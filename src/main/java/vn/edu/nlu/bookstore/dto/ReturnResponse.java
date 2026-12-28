package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.ReturnReason;
import vn.edu.nlu.bookstore.entity.ReturnRequest;
import vn.edu.nlu.bookstore.entity.ReturnStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record ReturnResponse(
		Long id,
		Long orderId,
		String customerName,
		String customerEmail,
		String phone,
		ReturnReason reason,
		String description,
		ReturnStatus status,
		List<Item> items,
		List<String> images,
		BigDecimal refundAmount,
		String rejectReason,
		String shippingCode,
		String shippingStatus,
		String customerShippingCode,
		LocalDateTime createdAt
) {
	public static ReturnResponse from(ReturnRequest request) {
		Order order = request.getOrder();
		return new ReturnResponse(
				request.getId(),
				order.getId(),
				order.getUser().getFullName(),
				order.getUser().getEmail(),
				order.getPhone(),
				request.getReason(),
				request.getDescription(),
				request.getStatus(),
				request.getItems().stream()
						.map(item -> new Item(item.getOrderItem().getBook().getId(),
								item.getOrderItem().getBook().getTitle(), item.getQuantity()))
						.toList(),
				List.copyOf(request.getImages()),
				request.getRefundAmount(),
				request.getRejectReason(),
				request.getShippingCode(),
				request.getShippingStatus(),
				request.getCustomerShippingCode(),
				request.getCreatedAt()
		);
	}

	public record Item(Long bookId, String title, Integer quantity) {
	}
}
