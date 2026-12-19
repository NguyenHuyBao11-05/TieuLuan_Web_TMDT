package vn.edu.nlu.bookstore.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nlu.bookstore.dto.CartItemRequest;
import vn.edu.nlu.bookstore.dto.CartItemResponse;
import vn.edu.nlu.bookstore.dto.CartMergeRequest;
import vn.edu.nlu.bookstore.dto.CartQuantityRequest;
import vn.edu.nlu.bookstore.service.CartService;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

	private final CartService cartService;

	@GetMapping
	public List<CartItemResponse> getCart(@AuthenticationPrincipal Jwt jwt) {
		return cartService.getCart(jwt.getSubject());
	}

	@PostMapping("/items")
	public List<CartItemResponse> addItem(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CartItemRequest request) {
		return cartService.addItem(jwt.getSubject(), request);
	}

	@PutMapping("/items/{bookId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void updateQuantity(@AuthenticationPrincipal Jwt jwt, @PathVariable Long bookId,
							   @Valid @RequestBody CartQuantityRequest request) {
		cartService.updateQuantity(jwt.getSubject(), bookId, request.quantity());
	}

	@DeleteMapping("/items/{bookId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void removeItem(@AuthenticationPrincipal Jwt jwt, @PathVariable Long bookId) {
		cartService.removeItem(jwt.getSubject(), bookId);
	}

	@DeleteMapping
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void clearCart(@AuthenticationPrincipal Jwt jwt) {
		cartService.clearCart(jwt.getSubject());
	}

	@PostMapping("/merge")
	public List<CartItemResponse> mergeCart(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CartMergeRequest request) {
		return cartService.mergeCart(jwt.getSubject(), request.items());
	}
}
