package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record AdminOrderResponse(
		Long id,
		String customerName,
		String customerEmail,
		String recipientName,
		String phone,
		String address,
		List<OrderItemResponse> items,
		OrderStatus status,
		BigDecimal totalAmount,
		LocalDateTime createdAt
) {
	public static AdminOrderResponse from(Order order) {
		String address = order.getAddressLine();
		if (order.getCity() != null) {
			address = address + ", " + order.getCity();
		}

		return new AdminOrderResponse(
				order.getId(),
				order.getUser().getFullName(),
				order.getUser().getEmail(),
				order.getRecipientName(),
				order.getPhone(),
				address,
				order.getItems().stream().map(OrderItemResponse::from).toList(),
				order.getStatus(),
				order.getTotalAmount(),
				order.getCreatedAt()
		);
	}
}
