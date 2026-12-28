package vn.edu.nlu.bookstore.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nlu.bookstore.dto.ShippingFeeResponse;
import vn.edu.nlu.bookstore.service.ShippingService;

@RestController
@RequestMapping("/api/shipping")
@RequiredArgsConstructor
public class ShippingController {

	private final ShippingService shippingService;

	@GetMapping("/fee")
	public ShippingFeeResponse getFee(@AuthenticationPrincipal Jwt jwt, @RequestParam String ward, @RequestParam String city) {
		return shippingService.calculateFee(jwt.getSubject(), ward, city);
	}
}
