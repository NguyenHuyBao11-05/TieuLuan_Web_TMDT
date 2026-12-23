package vn.edu.nlu.bookstore.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AddressRequest(
		@NotBlank(message = "Vui lòng nhập họ tên người nhận")
		@Size(max = 150, message = "Họ tên người nhận tối đa 150 ký tự")
		String recipientName,

		@NotBlank(message = "Vui lòng nhập số điện thoại")
		@Pattern(regexp = "^\\s*(0[35789]\\d{8})?\\s*$", message = "Số điện thoại không hợp lệ (10 số, đầu 03, 05, 07, 08, 09)")
		String phone,

		@NotBlank(message = "Vui lòng nhập địa chỉ")
		@Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
		String addressLine,

		@NotBlank(message = "Vui lòng nhập tỉnh/thành phố")
		@Size(max = 100, message = "Tỉnh/thành phố tối đa 100 ký tự")
		String city,

		Boolean isDefault
) {
}
