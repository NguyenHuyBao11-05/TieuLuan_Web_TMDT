package vn.edu.nlu.bookstore.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nlu.bookstore.dto.WalletResponse;
import vn.edu.nlu.bookstore.service.WalletService;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
public class WalletController {

	private final WalletService walletService;

	@GetMapping
	public WalletResponse getWallet(@AuthenticationPrincipal Jwt jwt) {
		return walletService.getWallet(jwt.getSubject());
	}
}
