package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.OrderRepository;
import vn.edu.nlu.bookstore.repository.ReturnRequestRepository;

import java.util.concurrent.TimeUnit;

@Slf4j
@Component
@RequiredArgsConstructor
public class ShippingJob {

	private final OrderRepository orderRepository;
	private final OrderService orderService;
	private final ReturnRequestRepository returnRequestRepository;
	private final ReturnService returnService;

	@Scheduled(initialDelay = 1, fixedDelay = 10, timeUnit = TimeUnit.MINUTES)
	public void updateShippingOrders() {
		for (Long id : orderRepository.findShippingOrderIds()) {
			try {
				orderService.updateFromShipping(id);
			} catch (ApiException ex) {
				log.warn("Khong cap nhat duoc don hang {}: {}", id, ex.getMessage());
			}
		}
	}

	@Scheduled(initialDelay = 1, fixedDelay = 10, timeUnit = TimeUnit.MINUTES)
	public void completeArrivedOrders() {
		orderService.completeArrivedOrders();
	}

	@Scheduled(initialDelay = 1, fixedDelay = 10, timeUnit = TimeUnit.MINUTES)
	public void updateShippingReturns() {
		for (Long id : returnRequestRepository.findShippingReturnIds()) {
			try {
				returnService.updateFromShipping(id);
			} catch (ApiException ex) {
				log.warn("Khong cap nhat duoc yeu cau tra hang {}: {}", id, ex.getMessage());
			}
		}
	}
}
