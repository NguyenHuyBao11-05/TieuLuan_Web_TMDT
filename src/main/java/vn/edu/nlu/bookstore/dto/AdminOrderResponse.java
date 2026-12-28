package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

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
		BigDecimal walletAmount,
		String shippingCode,
		String shippingStatus,
		LocalDateTime createdAt
) {
	public static AdminOrderResponse from(Order order) {
		String address = Stream.of(order.getAddressLine(), order.getWard(), order.getCity())
				.filter(Objects::nonNull)
				.collect(Collectors.joining(", "));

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
				order.getWalletAmount(),
				order.getShippingCode(),
				order.getShippingStatus(),
				order.getCreatedAt()
		);
	}
}
