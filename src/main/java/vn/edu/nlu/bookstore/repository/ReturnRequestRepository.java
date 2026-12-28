package vn.edu.nlu.bookstore.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.nlu.bookstore.entity.ReturnRequest;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, Long> {

	List<ReturnRequest> findAllByOrderByIdDesc();

	List<ReturnRequest> findByOrderIdOrderByIdDesc(Long orderId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT r FROM ReturnRequest r WHERE r.id = :id")
	Optional<ReturnRequest> findByIdForUpdate(@Param("id") Long id);

	@Query("SELECT r FROM ReturnRequest r JOIN r.images i WHERE i = :fileName")
	Optional<ReturnRequest> findByImage(@Param("fileName") String fileName);

	@Query("SELECT r.id FROM ReturnRequest r WHERE r.status = ReturnStatus.APPROVED AND r.shippingCode IS NOT NULL")
	List<Long> findShippingReturnIds();

	@Query("SELECT COALESCE(SUM(r.refundAmount), 0) FROM ReturnRequest r WHERE r.status = ReturnStatus.REFUNDED")
	BigDecimal sumRefundAmount();
}
