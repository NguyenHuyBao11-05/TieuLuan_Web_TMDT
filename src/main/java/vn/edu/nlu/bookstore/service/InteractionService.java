package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nlu.bookstore.entity.Book;
import vn.edu.nlu.bookstore.entity.InteractionType;
import vn.edu.nlu.bookstore.entity.User;
import vn.edu.nlu.bookstore.entity.UserInteraction;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.BookRepository;
import vn.edu.nlu.bookstore.repository.UserInteractionRepository;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class InteractionService {

	private static final int VIEW_GAP_MINUTES = 30;

	private final UserInteractionRepository interactionRepository;
	private final BookRepository bookRepository;
	private final AuthService authService;

	@Transactional
	public void recordView(String email, Long bookId) {
		User user = authService.findUser(email);
		Book book = bookRepository.findById(bookId)
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy sách"));

		LocalDateTime from = LocalDateTime.now().minusMinutes(VIEW_GAP_MINUTES);
		boolean viewedRecently = interactionRepository.existsByUserIdAndBookIdAndInteractionTypeAndCreatedAtAfter(
				user.getId(), bookId, InteractionType.VIEW, from);
		if (!viewedRecently) {
			record(user, book, InteractionType.VIEW);
		}
	}

	public void record(User user, Book book, InteractionType type) {
		UserInteraction interaction = new UserInteraction();
		interaction.setUser(user);
		interaction.setBook(book);
		interaction.setInteractionType(type);
		interactionRepository.save(interaction);
	}

	public void removeLastPurchase(User user, Book book) {
		interactionRepository.findFirstByUserIdAndBookIdAndInteractionTypeOrderByIdDesc(
						user.getId(), book.getId(), InteractionType.PURCHASE)
				.ifPresent(interactionRepository::delete);
	}
}
