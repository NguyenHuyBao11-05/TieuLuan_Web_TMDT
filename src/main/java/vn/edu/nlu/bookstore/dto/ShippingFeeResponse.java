package vn.edu.nlu.bookstore.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ShippingFeeResponse(
		BigDecimal fee,
		LocalDate expectedDelivery,
		boolean defaultFee,
		boolean estimatedFee,
		int weight
) {
}
