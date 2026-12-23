package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nlu.bookstore.dto.CartItemRequest;
import vn.edu.nlu.bookstore.dto.CartItemResponse;
import vn.edu.nlu.bookstore.entity.Book;
import vn.edu.nlu.bookstore.entity.CartItem;
import vn.edu.nlu.bookstore.entity.InteractionType;
import vn.edu.nlu.bookstore.entity.User;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.BookRepository;
import vn.edu.nlu.bookstore.repository.CartItemRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CartService {

	private final CartItemRepository cartItemRepository;
	private final BookRepository bookRepository;
	private final AuthService authService;
	private final InteractionService interactionService;

	@Transactional(readOnly = true)
	public List<CartItemResponse> getCart(String email) {
		return toResponse(authService.findUser(email));
	}

	@Transactional
	public List<CartItemResponse> addItem(String email, CartItemRequest request) {
		User user = authService.findUser(email);
		Book book = bookRepository.findById(request.bookId())
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy sách"));
		CartItem item = findOrCreateItem(user, book);

		checkStock(book, request.quantity(), item.getQuantity());
		item.setQuantity(item.getQuantity() + request.quantity());
		cartItemRepository.save(item);
		interactionService.record(user, book, InteractionType.ADD_TO_CART);
		return toResponse(user);
	}

	@Transactional
	public void updateQuantity(String email, Long bookId, int quantity) {
		User user = authService.findUser(email);
		CartItem item = cartItemRepository.findByUserIdAndBookId(user.getId(), bookId)
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Sách không có trong giỏ hàng"));

		checkStock(item.getBook(), quantity, 0);
		item.setQuantity(quantity);
	}

	@Transactional
	public void removeItem(String email, Long bookId) {
		User user = authService.findUser(email);
		cartItemRepository.deleteByUserIdAndBookId(user.getId(), bookId);
	}

	@Transactional
	public void clearCart(String email) {
		User user = authService.findUser(email);
		cartItemRepository.deleteByUserId(user.getId());
	}

	@Transactional
	public List<CartItemResponse> mergeCart(String email, List<CartItemRequest> requests) {
		User user = authService.findUser(email);
		for (CartItemRequest request : requests) {
			Book book = bookRepository.findById(request.bookId()).orElse(null);
			if (book == null || book.getStockQuantity() <= 0) {
				continue;
			}
			CartItem item = findOrCreateItem(user, book);
			int added = Math.min(request.quantity(), book.getStockQuantity() - item.getQuantity());
			if (added <= 0) {
				continue;
			}
			item.setQuantity(item.getQuantity() + added);
			cartItemRepository.save(item);
			interactionService.record(user, book, InteractionType.ADD_TO_CART);
		}
		return toResponse(user);
	}

	private CartItem findOrCreateItem(User user, Book book) {
		return cartItemRepository.findByUserIdAndBookId(user.getId(), book.getId())
				.orElseGet(() -> {
					CartItem item = new CartItem();
					item.setUser(user);
					item.setBook(book);
					item.setQuantity(0);
					return item;
				});
	}

	private void checkStock(Book book, int quantity, int currentQuantity) {
		if (book.getStockQuantity() <= 0) {
			throw new ApiException(HttpStatus.CONFLICT, "Sách đã hết hàng");
		}
		if (quantity > book.getStockQuantity() - currentQuantity) {
			throw new ApiException(HttpStatus.CONFLICT, "Số lượng vượt quá số sách còn trong kho");
		}
	}

	private List<CartItemResponse> toResponse(User user) {
		return cartItemRepository.findByUserIdOrderById(user.getId()).stream()
				.map(CartItemResponse::from)
				.toList();
	}
}
