package vn.edu.nlu.bookstore.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.nlu.bookstore.entity.CartItem;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

	List<CartItem> findByUserIdOrderById(Long userId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT c FROM CartItem c WHERE c.user.id = :userId ORDER BY c.id")
	List<CartItem> findAllForUpdate(@Param("userId") Long userId);

	@Query("SELECT SUM(c.quantity * c.book.weight) FROM CartItem c WHERE c.user.id = :userId")
	Integer sumWeight(@Param("userId") Long userId);

	Optional<CartItem> findByUserIdAndBookId(Long userId, Long bookId);

	void deleteByUserIdAndBookId(Long userId, Long bookId);

	void deleteByUserId(Long userId);
}
