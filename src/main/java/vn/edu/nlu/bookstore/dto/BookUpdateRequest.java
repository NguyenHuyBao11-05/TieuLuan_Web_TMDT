package vn.edu.nlu.bookstore.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record BookUpdateRequest(
		@NotNull(message = "Vui lòng nhập giá bán")
		@DecimalMin(value = "1000", message = "Giá bán từ 1.000đ đến 10.000.000đ")
		@DecimalMax(value = "10000000", message = "Giá bán từ 1.000đ đến 10.000.000đ")
		BigDecimal price,

		@NotNull(message = "Vui lòng nhập số lượng tồn kho")
		@Min(value = 0, message = "Tồn kho từ 0 đến 100.000")
		@Max(value = 100000, message = "Tồn kho từ 0 đến 100.000")
		Integer stockQuantity
) {
}
