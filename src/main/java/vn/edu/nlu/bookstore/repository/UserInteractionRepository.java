package vn.edu.nlu.bookstore.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.nlu.bookstore.entity.InteractionType;
import vn.edu.nlu.bookstore.entity.UserInteraction;

import java.time.LocalDateTime;
import java.util.Optional;

public interface UserInteractionRepository extends JpaRepository<UserInteraction, Long> {

	boolean existsByUserIdAndBookIdAndInteractionTypeAndCreatedAtAfter(Long userId, Long bookId,
																	   InteractionType type, LocalDateTime time);

	Optional<UserInteraction> findFirstByUserIdAndBookIdAndInteractionTypeOrderByIdDesc(Long userId, Long bookId,
																						InteractionType type);
}
