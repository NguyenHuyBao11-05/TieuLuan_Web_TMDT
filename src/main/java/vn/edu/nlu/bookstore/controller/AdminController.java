package vn.edu.nlu.bookstore.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nlu.bookstore.dto.AdminOrderResponse;
import vn.edu.nlu.bookstore.dto.BookResponse;
import vn.edu.nlu.bookstore.dto.BookUpdateRequest;
import vn.edu.nlu.bookstore.dto.OrderStatusRequest;
import vn.edu.nlu.bookstore.dto.StatsResponse;
import vn.edu.nlu.bookstore.service.BookService;
import vn.edu.nlu.bookstore.service.OrderService;
import vn.edu.nlu.bookstore.service.StatsService;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

	private final StatsService statsService;
	private final OrderService orderService;
	private final BookService bookService;

	@GetMapping("/stats")
	public StatsResponse getStats() {
		return statsService.getStats();
	}

	@GetMapping("/orders")
	public List<AdminOrderResponse> getOrders() {
		return orderService.getAllOrders();
	}

	@PutMapping("/orders/{id}/status")
	public AdminOrderResponse updateOrderStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusRequest request) {
		return orderService.updateStatus(id, request.status(), Boolean.TRUE.equals(request.withoutGhn()));
	}

	@PutMapping("/orders/{id}/shipping")
	public AdminOrderResponse updateFromShipping(@PathVariable Long id) {
		return orderService.updateFromShipping(id);
	}

	@PutMapping("/books/{id}")
	public BookResponse updateBook(@PathVariable Long id, @Valid @RequestBody BookUpdateRequest request) {
		return bookService.updateBook(id, request);
	}
}
