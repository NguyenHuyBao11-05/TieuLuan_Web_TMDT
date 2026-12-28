package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nlu.bookstore.dto.StatsResponse;
import vn.edu.nlu.bookstore.entity.OrderStatus;
import vn.edu.nlu.bookstore.entity.Role;
import vn.edu.nlu.bookstore.repository.OrderItemRepository;
import vn.edu.nlu.bookstore.repository.OrderRepository;
import vn.edu.nlu.bookstore.repository.ReturnRequestRepository;
import vn.edu.nlu.bookstore.repository.UserRepository;

@Service
@RequiredArgsConstructor
public class StatsService {

	private static final int TOP_BOOK_LIMIT = 5;

	private final OrderRepository orderRepository;
	private final OrderItemRepository orderItemRepository;
	private final UserRepository userRepository;
	private final ReturnRequestRepository returnRequestRepository;

	@Transactional(readOnly = true)
	public StatsResponse getStats() {
		return new StatsResponse(
				orderRepository.sumTotalAmountByStatus(OrderStatus.DELIVERED).subtract(returnRequestRepository.sumRefundAmount()),
				orderRepository.count(),
				orderRepository.countByStatus(OrderStatus.PENDING),
				userRepository.countByRole(Role.CUSTOMER),
				orderItemRepository.findTopBooks(OrderStatus.CANCELLED, PageRequest.of(0, TOP_BOOK_LIMIT))
		);
	}
}
