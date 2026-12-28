package vn.edu.nlu.bookstore.dto;

import jakarta.validation.constraints.NotNull;
import vn.edu.nlu.bookstore.entity.OrderStatus;

public record OrderStatusRequest(
		@NotNull(message = "Vui lòng chọn trạng thái")
		OrderStatus status,

		Boolean withoutGhn
) {
}
