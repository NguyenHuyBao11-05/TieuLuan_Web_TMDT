package vn.edu.nlu.bookstore.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.nlu.bookstore.entity.OrderItem;
import vn.edu.nlu.bookstore.entity.OrderStatus;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

	boolean existsByOrderUserIdAndBookIdAndOrderStatus(Long userId, Long bookId, OrderStatus status);
}
