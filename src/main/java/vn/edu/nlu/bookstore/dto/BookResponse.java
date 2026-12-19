package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.Book;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

public record BookResponse(
		Long id,
		String title,
		String author,
		String publisher,
		List<CategoryResponse> categories,
		BigDecimal price,
		BigDecimal originalPrice,
		Integer stockQuantity,
		Short publishedYear,
		String isbn,
		String coverImageUrl,
		BigDecimal averageRating,
		Integer ratingCount,
		String description,
		String descriptionEn
) {
	public static BookResponse from(Book book) {
		List<CategoryResponse> categories = book.getCategories().stream()
				.sorted(Comparator.comparing(c -> c.getId()))
				.map(CategoryResponse::from)
				.toList();

		return new BookResponse(
				book.getId(),
				book.getTitle(),
				book.getAuthor() != null ? book.getAuthor().getName() : null,
				book.getPublisher() != null ? book.getPublisher().getName() : null,
				categories,
				book.getPrice(),
				book.getOriginalPrice(),
				book.getStockQuantity(),
				book.getPublishedYear(),
				book.getIsbn(),
				book.getCoverImageUrl(),
				book.getAverageRating(),
				book.getRatingCount(),
				book.getDescription(),
				book.getDescriptionEn()
		);
	}
}
