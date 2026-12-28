package vn.edu.nlu.bookstore.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReturnShippingRequest(
		@NotBlank(message = "Vui lòng nhập mã vận đơn")
		@Size(max = 50, message = "Mã vận đơn tối đa 50 ký tự")
		String shippingCode
) {
}
