package vn.edu.nlu.bookstore.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nlu.bookstore.dto.AdminOrderResponse;
import vn.edu.nlu.bookstore.dto.BookResponse;
import vn.edu.nlu.bookstore.dto.BookUpdateRequest;
import vn.edu.nlu.bookstore.dto.OrderStatusRequest;
import vn.edu.nlu.bookstore.dto.ReturnRejectRequest;
import vn.edu.nlu.bookstore.dto.ReturnResponse;
import vn.edu.nlu.bookstore.dto.StatsResponse;
import vn.edu.nlu.bookstore.service.BookService;
import vn.edu.nlu.bookstore.service.OrderService;
import vn.edu.nlu.bookstore.service.ReturnService;
import vn.edu.nlu.bookstore.service.StatsService;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

	private final StatsService statsService;
	private final OrderService orderService;
	private final BookService bookService;
	private final ReturnService returnService;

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

	@PutMapping("/orders/{id}/delivery")
	public AdminOrderResponse finishDelivery(@PathVariable Long id, @RequestParam boolean success) {
		return orderService.finishDelivery(id, success);
	}

	@PutMapping("/orders/{id}/reship")
	public AdminOrderResponse reshipLostOrder(@PathVariable Long id) {
		return orderService.reshipLostOrder(id);
	}

	@PutMapping("/orders/{id}/cancel-lost")
	public AdminOrderResponse cancelLostOrder(@PathVariable Long id) {
		return orderService.cancelLostOrder(id);
	}

	@GetMapping("/returns")
	public List<ReturnResponse> getReturns() {
		return returnService.getAllReturns();
	}

	@PutMapping("/returns/{id}/approve")
	public ReturnResponse approveReturn(@PathVariable Long id, @RequestParam(defaultValue = "false") boolean withoutGhn) {
		return returnService.approve(id, withoutGhn);
	}

	@PutMapping("/returns/{id}/reject")
	public ReturnResponse rejectReturn(@PathVariable Long id, @Valid @RequestBody ReturnRejectRequest request) {
		return returnService.reject(id, request.reason());
	}

	@PutMapping("/returns/{id}/shipping")
	public ReturnResponse updateReturnFromShipping(@PathVariable Long id) {
		return returnService.updateFromShipping(id);
	}

	@PutMapping("/returns/{id}/refund")
	public ReturnResponse refundReturn(@PathVariable Long id, @RequestParam boolean restoreStock) {
		return returnService.refund(id, restoreStock);
	}

	@PutMapping("/books/{id}")
	public BookResponse updateBook(@PathVariable Long id, @Valid @RequestBody BookUpdateRequest request) {
		return bookService.updateBook(id, request);
	}
}
