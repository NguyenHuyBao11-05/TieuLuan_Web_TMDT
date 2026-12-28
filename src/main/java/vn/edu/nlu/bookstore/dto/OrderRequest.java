package vn.edu.nlu.bookstore.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record OrderRequest(
		@NotNull(message = "Vui lòng chọn địa chỉ giao hàng")
		Long addressId,

		@Size(max = 500, message = "Ghi chú tối đa 500 ký tự")
		String note,

		@NotNull(message = "Thiếu phí vận chuyển")
		BigDecimal shippingFee,

		@PositiveOrZero(message = "Số tiền trong ví không hợp lệ")
		@Digits(integer = 10, fraction = 0, message = "Số tiền trong ví không hợp lệ")
		BigDecimal walletAmount
) {
}
