package vn.edu.nlu.bookstore.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import vn.edu.nlu.bookstore.dto.ReturnCreateRequest;
import vn.edu.nlu.bookstore.dto.ReturnResponse;
import vn.edu.nlu.bookstore.dto.ReturnShippingRequest;
import vn.edu.nlu.bookstore.service.ReturnService;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReturnController {

	private final ReturnService returnService;

	@GetMapping("/orders/{orderId}/returns")
	public List<ReturnResponse> getReturns(@AuthenticationPrincipal Jwt jwt, @PathVariable Long orderId) {
		return returnService.getReturns(jwt.getSubject(), orderId);
	}

	@PostMapping("/orders/{orderId}/returns")
	@ResponseStatus(HttpStatus.CREATED)
	public ReturnResponse createReturn(@AuthenticationPrincipal Jwt jwt,
									   @PathVariable Long orderId,
									   @Valid @RequestPart("data") ReturnCreateRequest data,
									   @RequestPart(name = "images", required = false) List<MultipartFile> images) {
		return returnService.createReturn(jwt.getSubject(), orderId, data, images);
	}

	@PutMapping("/returns/{id}/cancel")
	public ReturnResponse cancelReturn(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		return returnService.cancelReturn(jwt.getSubject(), id);
	}

	@PutMapping("/returns/{id}/shipping-code")
	public ReturnResponse saveShippingCode(@AuthenticationPrincipal Jwt jwt,
										   @PathVariable Long id,
										   @Valid @RequestBody ReturnShippingRequest request) {
		return returnService.saveCustomerShippingCode(jwt.getSubject(), id, request.shippingCode());
	}

	@GetMapping("/returns/images/{fileName}")
	public ResponseEntity<Resource> getImage(@AuthenticationPrincipal Jwt jwt, @PathVariable String fileName) {
		Resource image = returnService.getImage(jwt.getSubject(), fileName);
		return ResponseEntity.ok()
				.contentType(MediaTypeFactory.getMediaType(image).orElse(MediaType.APPLICATION_OCTET_STREAM))
				.body(image);
	}
}
