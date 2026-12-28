package vn.edu.nlu.bookstore.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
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
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
public class Order {

	public static final int RETURN_DAYS = 7;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(name = "recipient_name", nullable = false, length = 150)
	private String recipientName;

	@Column(nullable = false, length = 20)
	private String phone;

	@Column(name = "address_line", nullable = false)
	private String addressLine;

	@Column(length = 100)
	private String ward;

	@Column(length = 100)
	private String city;

	@Column(length = 500)
	private String note;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private OrderStatus status = OrderStatus.PENDING;

	@Column(name = "shipping_fee", nullable = false, precision = 12, scale = 2)
	private BigDecimal shippingFee;

	@Column(name = "total_amount", nullable = false, precision = 12, scale = 2)
	private BigDecimal totalAmount;

	@Column(name = "shipping_code", length = 50)
	private String shippingCode;

	@Column(name = "shipping_status", length = 50)
	private String shippingStatus;

	@Column(name = "expected_delivery")
	private LocalDate expectedDelivery;

	@Column(name = "wallet_amount", nullable = false, precision = 12, scale = 2)
	private BigDecimal walletAmount = BigDecimal.ZERO;

	@Column(name = "delivered_at")
	private LocalDateTime deliveredAt;

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private LocalDateTime createdAt;

	@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<OrderItem> items = new ArrayList<>();

	public boolean isArrived() {
		return "delivered".equals(shippingStatus);
	}

	public boolean isLost() {
		return "lost".equals(shippingStatus) || "damage".equals(shippingStatus);
	}

	public boolean canReturn() {
		return status == OrderStatus.DELIVERED && deliveredAt != null
				&& deliveredAt.plusDays(RETURN_DAYS).isAfter(LocalDateTime.now());
	}

	public BigDecimal getCodAmount() {
		return totalAmount.subtract(walletAmount);
	}
}
