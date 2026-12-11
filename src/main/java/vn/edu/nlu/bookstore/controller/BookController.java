package vn.edu.nlu.bookstore.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nlu.bookstore.dto.BookResponse;
import vn.edu.nlu.bookstore.dto.PageResponse;
import vn.edu.nlu.bookstore.dto.ReviewResponse;
import vn.edu.nlu.bookstore.service.BookService;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {

	private final BookService bookService;

	@GetMapping
	public PageResponse<BookResponse> getBooks(@RequestParam(required = false) String q,
											   @RequestParam(required = false) String category,
											   @RequestParam(required = false) BigDecimal minPrice,
											   @RequestParam(required = false) BigDecimal maxPrice,
											   @RequestParam(defaultValue = "popular") String sort,
											   @RequestParam(defaultValue = "1") int page,
											   @RequestParam(defaultValue = "12") int size) {
		return bookService.getBooks(q, category, minPrice, maxPrice, sort, page, size);
	}

	@GetMapping("/{id}")
	public BookResponse getBook(@PathVariable Long id) {
		return bookService.getBook(id);
	}

	@GetMapping("/{id}/related")
	public List<BookResponse> getRelatedBooks(@PathVariable Long id, @RequestParam(defaultValue = "6") int limit) {
		return bookService.getRelatedBooks(id, limit);
	}

	@GetMapping("/{id}/reviews")
	public List<ReviewResponse> getReviews(@PathVariable Long id) {
		return bookService.getReviews(id);
	}
}
