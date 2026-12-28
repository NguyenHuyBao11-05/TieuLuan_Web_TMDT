package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nlu.bookstore.dto.WalletResponse;
import vn.edu.nlu.bookstore.dto.WalletTransactionResponse;
import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.User;
import vn.edu.nlu.bookstore.entity.WalletTransaction;
import vn.edu.nlu.bookstore.entity.WalletTransactionType;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.UserRepository;
import vn.edu.nlu.bookstore.repository.WalletTransactionRepository;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class WalletService {

	private final WalletTransactionRepository transactionRepository;
	private final UserRepository userRepository;
	private final AuthService authService;

	@Transactional(readOnly = true)
	public WalletResponse getWallet(String email) {
		User user = authService.findUser(email);
		return new WalletResponse(user.getWalletBalance(),
				transactionRepository.findByUserIdOrderByIdDesc(user.getId()).stream()
						.map(WalletTransactionResponse::from)
						.toList());
	}

	@Transactional
	public void changeBalance(Order order, BigDecimal amount, WalletTransactionType type) {
		if (amount.signum() == 0) {
			return;
		}
		User user = order.getUser();
		if (userRepository.changeWalletBalance(user.getId(), amount) == 0) {
			throw new ApiException(HttpStatus.CONFLICT, "Số dư trong ví không đủ, vui lòng kiểm tra lại");
		}

		WalletTransaction transaction = new WalletTransaction();
		transaction.setUser(user);
		transaction.setOrder(order);
		transaction.setType(type);
		transaction.setAmount(amount);
		transactionRepository.save(transaction);
	}
}
