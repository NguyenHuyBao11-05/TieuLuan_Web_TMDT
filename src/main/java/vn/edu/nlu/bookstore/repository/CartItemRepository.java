package vn.edu.nlu.bookstore.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.nlu.bookstore.entity.CartItem;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

	List<CartItem> findByUserIdOrderById(Long userId);

	Optional<CartItem> findByUserIdAndBookId(Long userId, Long bookId);

	void deleteByUserIdAndBookId(Long userId, Long bookId);

	void deleteByUserId(Long userId);
}
