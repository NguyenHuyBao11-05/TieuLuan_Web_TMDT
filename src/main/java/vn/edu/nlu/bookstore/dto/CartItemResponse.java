package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.CartItem;

public record CartItemResponse(
		Long bookId,
		Integer quantity,
		BookResponse book
) {
	public static CartItemResponse from(CartItem item) {
		return new CartItemResponse(item.getBook().getId(), item.getQuantity(), BookResponse.from(item.getBook()));
	}
}
