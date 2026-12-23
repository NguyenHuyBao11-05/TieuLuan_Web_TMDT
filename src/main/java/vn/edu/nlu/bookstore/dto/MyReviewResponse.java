package vn.edu.nlu.bookstore.dto;

public record MyReviewResponse(
		boolean canReview,
		ReviewResponse review
) {
}
