package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.Category;

public record CategoryResponse(
		Long id,
		String name,
		String slug,
		Long bookCount
) {
	public static CategoryResponse from(Category category) {
		return new CategoryResponse(category.getId(), category.getName(), category.getSlug(), null);
	}

	public static CategoryResponse from(Category category, long bookCount) {
		return new CategoryResponse(category.getId(), category.getName(), category.getSlug(), bookCount);
	}
}
