package vn.edu.nlu.bookstore.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CartItemRequest(
		@NotNull(message = "Thiếu mã sách")
		Long bookId,

		@NotNull(message = "Thiếu số lượng")
		@Min(value = 1, message = "Số lượng phải từ 1 trở lên")
		Integer quantity
) {
}
