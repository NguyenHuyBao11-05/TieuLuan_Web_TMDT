package vn.edu.nlu.bookstore.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "return_requests")
@Getter
@Setter
@NoArgsConstructor
public class ReturnRequest {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "order_id", nullable = false)
	private Order order;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ReturnReason reason;

	@Column(length = 500)
	private String description;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ReturnStatus status = ReturnStatus.PENDING;

	@Column(name = "refund_amount", nullable = false, precision = 12, scale = 2)
	private BigDecimal refundAmount;

	@Column(name = "reject_reason", length = 500)
	private String rejectReason;

	@Column(name = "shipping_code", length = 50)
	private String shippingCode;

	@Column(name = "shipping_status", length = 50)
	private String shippingStatus;

	@Column(name = "customer_shipping_code", length = 50)
	private String customerShippingCode;

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private LocalDateTime createdAt;

	@OneToMany(mappedBy = "returnRequest", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<ReturnItem> items = new ArrayList<>();

	@ElementCollection
	@CollectionTable(name = "return_images", joinColumns = @JoinColumn(name = "return_id"))
	@Column(name = "file_name", nullable = false, length = 50)
	private List<String> images = new ArrayList<>();
}
