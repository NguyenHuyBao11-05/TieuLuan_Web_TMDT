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
import vn.edu.nlu.bookstore.dto.AddressRequest;
import vn.edu.nlu.bookstore.dto.AddressResponse;
import vn.edu.nlu.bookstore.service.AddressService;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
public class AddressController {

	private final AddressService addressService;

	@GetMapping
	public List<AddressResponse> getAddresses(@AuthenticationPrincipal Jwt jwt) {
		return addressService.getAddresses(jwt.getSubject());
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public AddressResponse createAddress(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody AddressRequest request) {
		return addressService.createAddress(jwt.getSubject(), request);
	}

	@PutMapping("/{id}")
	public AddressResponse updateAddress(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
										 @Valid @RequestBody AddressRequest request) {
		return addressService.updateAddress(jwt.getSubject(), id, request);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deleteAddress(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		addressService.deleteAddress(jwt.getSubject(), id);
	}
}
