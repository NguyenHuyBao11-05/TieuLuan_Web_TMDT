package vn.edu.nlu.bookstore.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.nlu.bookstore.entity.Review;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {

	List<Review> findByBookIdOrderByCreatedAtDesc(Long bookId);

	Optional<Review> findByUserIdAndBookId(Long userId, Long bookId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT r FROM Review r WHERE r.user.id = :userId AND r.book.id = :bookId")
	Optional<Review> findForUpdate(@Param("userId") Long userId, @Param("bookId") Long bookId);
}
