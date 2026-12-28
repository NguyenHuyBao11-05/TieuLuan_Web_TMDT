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
import vn.edu.nlu.bookstore.dto.OrderRequest;
import vn.edu.nlu.bookstore.dto.OrderResponse;
import vn.edu.nlu.bookstore.dto.ShippingFeeResponse;
import vn.edu.nlu.bookstore.service.OrderService;
import vn.edu.nlu.bookstore.service.ShippingService;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

	private final OrderService orderService;
	private final ShippingService shippingService;

	@GetMapping
	public List<OrderResponse> getOrders(@AuthenticationPrincipal Jwt jwt) {
		return orderService.getOrders(jwt.getSubject());
	}

	@GetMapping("/{id}")
	public OrderResponse getOrder(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		return orderService.getOrder(jwt.getSubject(), id);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public OrderResponse createOrder(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody OrderRequest request) {
		ShippingFeeResponse shipping = shippingService.calculateFee(jwt.getSubject(), request.addressId());
		return orderService.createOrder(jwt.getSubject(), request, shipping);
	}

	@PutMapping("/{id}/received")
	public OrderResponse confirmReceived(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		return orderService.confirmReceived(jwt.getSubject(), id);
	}

	@PutMapping("/{id}/cancel")
	public OrderResponse cancelOrder(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		return orderService.cancelOrder(jwt.getSubject(), id);
	}
}
