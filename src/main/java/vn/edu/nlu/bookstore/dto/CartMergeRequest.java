package vn.edu.nlu.bookstore.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CartMergeRequest(
		@NotNull(message = "Thiếu danh sách sách")
		@Size(max = 100, message = "Giỏ hàng tối đa 100 loại sách")
		List<@NotNull @Valid CartItemRequest> items
) {
}
