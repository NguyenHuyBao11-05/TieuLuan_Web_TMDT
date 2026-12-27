package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nlu.bookstore.dto.BookResponse;
import vn.edu.nlu.bookstore.dto.BookUpdateRequest;
import vn.edu.nlu.bookstore.dto.PageResponse;
import vn.edu.nlu.bookstore.dto.ReviewResponse;
import vn.edu.nlu.bookstore.entity.Book;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.BookRepository;
import vn.edu.nlu.bookstore.repository.ReviewRepository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class BookService {

	private static final int MAX_PAGE_SIZE = 50;

	private final BookRepository bookRepository;
	private final ReviewRepository reviewRepository;

	@Transactional(readOnly = true)
	public PageResponse<BookResponse> getBooks(String keyword, String category, BigDecimal minPrice, BigDecimal maxPrice,
											   String sort, int page, int size) {
		int pageIndex = Math.max(page, 1) - 1;
		int pageSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
		Pageable pageable = PageRequest.of(pageIndex, pageSize, toSort(sort));

		Page<Book> books = bookRepository.search(blankToNull(keyword), blankToNull(category), minPrice, maxPrice, pageable);
		return PageResponse.from(books.map(BookResponse::from));
	}

	@Transactional(readOnly = true)
	public BookResponse getBook(Long id) {
		return BookResponse.from(findBook(id));
	}

	@Transactional(readOnly = true)
	public List<BookResponse> getRelatedBooks(Long id, int limit) {
		Book book = findBook(id);
		int size = Math.min(Math.max(limit, 1), MAX_PAGE_SIZE);
		Sort popular = Sort.by("ratingCount").descending();

		List<Book> related = new ArrayList<>();
		if (!book.getCategories().isEmpty()) {
			related.addAll(bookRepository.findDistinctByCategoriesInAndIdNot(book.getCategories(), id, PageRequest.of(0, size, popular)));
		}

		if (related.size() < size) {
			Set<Long> addedIds = new HashSet<>();
			addedIds.add(id);
			related.forEach(b -> addedIds.add(b.getId()));

			for (Book other : bookRepository.findAll(PageRequest.of(0, size * 2, popular))) {
				if (related.size() >= size) {
					break;
				}
				if (addedIds.add(other.getId())) {
					related.add(other);
				}
			}
		}

		return related.stream().map(BookResponse::from).toList();
	}

	@Transactional(readOnly = true)
	public List<ReviewResponse> getReviews(Long bookId) {
		findBook(bookId);
		return reviewRepository.findByBookIdOrderByCreatedAtDesc(bookId).stream()
				.map(ReviewResponse::from)
				.toList();
	}

	private Book findBook(Long id) {
		return bookRepository.findById(id)
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy sách"));
	}

	@Transactional
	public BookResponse updateBook(Long id, BookUpdateRequest request) {
		Book book = bookRepository.findByIdForUpdate(id)
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy sách"));
		book.setPrice(request.price());
		book.setStockQuantity(request.stockQuantity());
		return BookResponse.from(book);
	}

	private Sort toSort(String sort) {
		Sort result = switch (sort == null ? "" : sort) {
			case "newest" -> Sort.by("publishedYear").descending();
			case "rating" -> Sort.by("averageRating").descending();
			case "price-asc" -> Sort.by("price").ascending();
			case "price-desc" -> Sort.by("price").descending();
			default -> Sort.by("ratingCount").descending();
		};
		return result.and(Sort.by("id"));
	}

	private String blankToNull(String value) {
		if (value == null || value.isBlank()) {
			return null;
		}
		return value.trim();
	}
}
