package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.Book;
import vn.edu.nlu.bookstore.entity.OrderItem;

import java.math.BigDecimal;

public record OrderItemResponse(
		Long bookId,
		String title,
		String author,
		Integer quantity,
		BigDecimal unitPrice
) {
	public static OrderItemResponse from(OrderItem item) {
		Book book = item.getBook();
		return new OrderItemResponse(book.getId(), book.getTitle(),
				book.getAuthor() != null ? book.getAuthor().getName() : null,
				item.getQuantity(), item.getUnitPrice());
	}
}
