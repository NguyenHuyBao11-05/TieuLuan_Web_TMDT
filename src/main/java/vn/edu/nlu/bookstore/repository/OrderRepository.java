package vn.edu.nlu.bookstore.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

	List<Order> findByUserIdOrderByIdDesc(Long userId);

	Optional<Order> findByIdAndUserId(Long id, Long userId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT o FROM Order o WHERE o.id = :id AND o.user.id = :userId")
	Optional<Order> findForUpdate(@Param("id") Long id, @Param("userId") Long userId);

	List<Order> findAllByOrderByIdDesc();

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT o FROM Order o WHERE o.id = :id")
	Optional<Order> findByIdForUpdate(@Param("id") Long id);

	@Query("SELECT o.id FROM Order o WHERE o.status = OrderStatus.SHIPPING AND o.shippingCode IS NOT NULL AND o.shippingStatus <> 'delivered'")
	List<Long> findShippingOrderIds();

	@Modifying
	@Query("UPDATE Order o SET o.status = OrderStatus.DELIVERED WHERE o.status = OrderStatus.SHIPPING AND o.shippingStatus = 'delivered' AND o.deliveredAt < :time")
	void completeArrivedOrders(@Param("time") LocalDateTime time);

	long countByStatus(OrderStatus status);

	@Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.status = :status")
	BigDecimal sumTotalAmountByStatus(@Param("status") OrderStatus status);
}
