package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nlu.bookstore.dto.MyReviewResponse;
import vn.edu.nlu.bookstore.dto.ReviewRequest;
import vn.edu.nlu.bookstore.dto.ReviewResponse;
import vn.edu.nlu.bookstore.entity.Book;
import vn.edu.nlu.bookstore.entity.OrderStatus;
import vn.edu.nlu.bookstore.entity.Review;
import vn.edu.nlu.bookstore.entity.User;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.BookRepository;
import vn.edu.nlu.bookstore.repository.OrderItemRepository;
import vn.edu.nlu.bookstore.repository.ReviewRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class ReviewService {

	private final ReviewRepository reviewRepository;
	private final BookRepository bookRepository;
	private final OrderItemRepository orderItemRepository;
	private final AuthService authService;

	@Transactional(readOnly = true)
	public MyReviewResponse getMyReview(String email, Long bookId) {
		User user = authService.findUser(email);
		if (!bookRepository.existsById(bookId)) {
			throw bookNotFound();
		}
		ReviewResponse review = reviewRepository.findByUserIdAndBookId(user.getId(), bookId)
				.map(ReviewResponse::from)
				.orElse(null);
		return new MyReviewResponse(hasReceivedBook(user, bookId), review);
	}

	@Transactional
	public ReviewResponse saveReview(String email, Long bookId, ReviewRequest request) {
		User user = authService.findUser(email);
		Book book = bookRepository.findByIdForUpdate(bookId).orElseThrow(this::bookNotFound);
		if (!hasReceivedBook(user, bookId)) {
			throw new ApiException(HttpStatus.FORBIDDEN, "Bạn chỉ được đánh giá sách đã mua và đã nhận hàng");
		}

		BigDecimal total = book.getAverageRating().multiply(BigDecimal.valueOf(book.getRatingCount()));
		Review review = reviewRepository.findForUpdate(user.getId(), bookId).orElse(null);
		if (review == null) {
			review = new Review();
			review.setUser(user);
			review.setBook(book);
			book.setRatingCount(book.getRatingCount() + 1);
		} else {
			total = total.subtract(BigDecimal.valueOf(review.getRating()));
		}

		total = total.add(BigDecimal.valueOf(request.rating()));
		book.setAverageRating(total.divide(BigDecimal.valueOf(book.getRatingCount()), 2, RoundingMode.HALF_UP));

		review.setRating(request.rating().byteValue());
		review.setComment(request.comment() == null || request.comment().isBlank() ? null : request.comment().trim());
		reviewRepository.save(review);
		return ReviewResponse.from(review);
	}

	private boolean hasReceivedBook(User user, Long bookId) {
		return orderItemRepository.existsByOrderUserIdAndBookIdAndOrderStatus(user.getId(), bookId, OrderStatus.DELIVERED);
	}

	private ApiException bookNotFound() {
		return new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy sách");
	}
}
