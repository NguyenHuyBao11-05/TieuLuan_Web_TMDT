package vn.edu.nlu.bookstore.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ReturnItemRequest(
		@NotNull(message = "Vui lòng chọn sách cần trả")
		Long bookId,

		@NotNull(message = "Vui lòng nhập số lượng")
		@Min(value = 1, message = "Số lượng phải từ 1 trở lên")
		Integer quantity
) {
}
