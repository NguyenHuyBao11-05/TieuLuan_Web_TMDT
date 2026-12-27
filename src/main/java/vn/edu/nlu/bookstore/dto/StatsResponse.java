package vn.edu.nlu.bookstore.dto;

import java.math.BigDecimal;
import java.util.List;

public record StatsResponse(
		BigDecimal revenue,
		long totalOrders,
		long pendingOrders,
		long customers,
		List<TopBookResponse> topBooks
) {
}
