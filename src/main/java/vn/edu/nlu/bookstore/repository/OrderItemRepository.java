package vn.edu.nlu.bookstore.repository;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.nlu.bookstore.dto.TopBookResponse;
import vn.edu.nlu.bookstore.entity.OrderItem;
import vn.edu.nlu.bookstore.entity.OrderStatus;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

	boolean existsByOrderUserIdAndBookIdAndOrderStatus(Long userId, Long bookId, OrderStatus status);

	@Query("""
			SELECT new vn.edu.nlu.bookstore.dto.TopBookResponse(b.id, b.title, SUM(i.quantity))
			FROM OrderItem i
			JOIN i.book b
			WHERE i.order.status <> :excludedStatus
			GROUP BY b.id, b.title
			ORDER BY SUM(i.quantity) DESC, b.id
			""")
	List<TopBookResponse> findTopBooks(@Param("excludedStatus") OrderStatus excludedStatus, Pageable pageable);
}
