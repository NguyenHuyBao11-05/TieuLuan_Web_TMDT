package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.WalletTransaction;
import vn.edu.nlu.bookstore.entity.WalletTransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record WalletTransactionResponse(
		Long id,
		WalletTransactionType type,
		Long orderId,
		BigDecimal amount,
		LocalDateTime createdAt
) {
	public static WalletTransactionResponse from(WalletTransaction transaction) {
		return new WalletTransactionResponse(
				transaction.getId(),
				transaction.getType(),
				transaction.getOrder() != null ? transaction.getOrder().getId() : null,
				transaction.getAmount(),
				transaction.getCreatedAt()
		);
	}
}
