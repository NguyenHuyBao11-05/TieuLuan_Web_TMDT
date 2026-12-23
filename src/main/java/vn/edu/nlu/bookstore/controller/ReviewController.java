package vn.edu.nlu.bookstore.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nlu.bookstore.dto.MyReviewResponse;
import vn.edu.nlu.bookstore.dto.ReviewRequest;
import vn.edu.nlu.bookstore.dto.ReviewResponse;
import vn.edu.nlu.bookstore.service.InteractionService;
import vn.edu.nlu.bookstore.service.ReviewService;

@RestController
@RequestMapping("/api/books/{bookId}")
@RequiredArgsConstructor
public class ReviewController {

	private final ReviewService reviewService;
	private final InteractionService interactionService;

	@GetMapping("/my-review")
	public MyReviewResponse getMyReview(@AuthenticationPrincipal Jwt jwt, @PathVariable Long bookId) {
		return reviewService.getMyReview(jwt.getSubject(), bookId);
	}

	@PutMapping("/my-review")
	public ReviewResponse saveReview(@AuthenticationPrincipal Jwt jwt, @PathVariable Long bookId,
									 @Valid @RequestBody ReviewRequest request) {
		return reviewService.saveReview(jwt.getSubject(), bookId, request);
	}

	@PostMapping("/view")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void recordView(@AuthenticationPrincipal Jwt jwt, @PathVariable Long bookId) {
		interactionService.recordView(jwt.getSubject(), bookId);
	}
}
