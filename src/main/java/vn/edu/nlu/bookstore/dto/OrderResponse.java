package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
		Long id,
		OrderStatus status,
		String recipientName,
		String phone,
		String addressLine,
		String ward,
		String city,
		String note,
		List<OrderItemResponse> items,
		BigDecimal shippingFee,
		BigDecimal totalAmount,
		BigDecimal walletAmount,
		boolean canReturn,
		String shippingCode,
		String shippingStatus,
		LocalDate expectedDelivery,
		LocalDateTime createdAt
) {
	public static OrderResponse from(Order order) {
		return new OrderResponse(
				order.getId(),
				order.getStatus(),
				order.getRecipientName(),
				order.getPhone(),
				order.getAddressLine(),
				order.getWard(),
				order.getCity(),
				order.getNote(),
				order.getItems().stream().map(OrderItemResponse::from).toList(),
				order.getShippingFee(),
				order.getTotalAmount(),
				order.getWalletAmount(),
				order.canReturn(),
				order.getShippingCode(),
				order.getShippingStatus(),
				order.getExpectedDelivery(),
				order.getCreatedAt()
		);
	}
}
