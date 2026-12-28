package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nlu.bookstore.dto.AdminOrderResponse;
import vn.edu.nlu.bookstore.dto.OrderRequest;
import vn.edu.nlu.bookstore.dto.OrderResponse;
import vn.edu.nlu.bookstore.dto.ShippingFeeResponse;
import vn.edu.nlu.bookstore.entity.Address;
import vn.edu.nlu.bookstore.entity.Book;
import vn.edu.nlu.bookstore.entity.CartItem;
import vn.edu.nlu.bookstore.entity.InteractionType;
import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.OrderItem;
import vn.edu.nlu.bookstore.entity.OrderStatus;
import vn.edu.nlu.bookstore.entity.User;
import vn.edu.nlu.bookstore.entity.WalletTransactionType;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.BookRepository;
import vn.edu.nlu.bookstore.repository.CartItemRepository;
import vn.edu.nlu.bookstore.repository.OrderRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

	private static final int AUTO_COMPLETE_DAYS = 3;

	private final OrderRepository orderRepository;
	private final CartItemRepository cartItemRepository;
	private final BookRepository bookRepository;
	private final AddressService addressService;
	private final AuthService authService;
	private final InteractionService interactionService;
	private final ShippingService shippingService;
	private final WalletService walletService;

	@Transactional(readOnly = true)
	public List<OrderResponse> getOrders(String email) {
		User user = authService.findUser(email);
		return orderRepository.findByUserIdOrderByIdDesc(user.getId()).stream()
				.map(OrderResponse::from)
				.toList();
	}

	@Transactional(readOnly = true)
	public OrderResponse getOrder(String email, Long id) {
		User user = authService.findUser(email);
		return orderRepository.findByIdAndUserId(id, user.getId())
				.map(OrderResponse::from)
				.orElseThrow(this::orderNotFound);
	}

	@Transactional
	public OrderResponse createOrder(String email, OrderRequest request, ShippingFeeResponse shipping) {
		User user = authService.findUser(email);
		Address address = addressService.findAddress(user, request.addressId());

		List<CartItem> cartItems = cartItemRepository.findAllForUpdate(user.getId());
		if (cartItems.isEmpty()) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Giỏ hàng đang trống");
		}
		bookRepository.findAllForUpdate(cartItems.stream().map(item -> item.getBook().getId()).toList());

		Order order = new Order();
		order.setUser(user);
		order.setRecipientName(address.getRecipientName());
		order.setPhone(address.getPhone());
		order.setAddressLine(address.getAddressLine());
		order.setWard(address.getWard());
		order.setCity(address.getCity());
		order.setNote(request.note() == null || request.note().isBlank() ? null : request.note().trim());

		BigDecimal subtotal = BigDecimal.ZERO;
		int weight = 0;
		for (CartItem cartItem : cartItems) {
			Book book = cartItem.getBook();
			int quantity = cartItem.getQuantity();
			if (quantity > book.getStockQuantity()) {
				throw new ApiException(HttpStatus.CONFLICT, "Số lượng vượt quá số sách còn trong kho");
			}
			book.setStockQuantity(book.getStockQuantity() - quantity);

			OrderItem item = new OrderItem();
			item.setOrder(order);
			item.setBook(book);
			item.setQuantity(quantity);
			item.setUnitPrice(book.getPrice());
			order.getItems().add(item);

			subtotal = subtotal.add(book.getPrice().multiply(BigDecimal.valueOf(quantity)));
			weight += book.getWeight() * quantity;
		}

		if (weight != shipping.weight() || shipping.fee().compareTo(request.shippingFee()) != 0) {
			throw new ApiException(HttpStatus.CONFLICT, "Phí vận chuyển đã thay đổi, vui lòng kiểm tra lại trước khi đặt hàng");
		}
		order.setShippingFee(shipping.fee());
		order.setExpectedDelivery(shipping.expectedDelivery());
		order.setTotalAmount(subtotal.add(shipping.fee()));
		if (request.walletAmount() != null) {
			if (request.walletAmount().compareTo(order.getTotalAmount()) > 0) {
				throw new ApiException(HttpStatus.BAD_REQUEST, "Số tiền trong ví không hợp lệ");
			}
			order.setWalletAmount(request.walletAmount());
		}
		orderRepository.save(order);
		walletService.changeBalance(order, order.getWalletAmount().negate(), WalletTransactionType.PAYMENT);
		cartItemRepository.deleteAll(cartItems);
		for (OrderItem item : order.getItems()) {
			interactionService.record(user, item.getBook(), InteractionType.PURCHASE);
		}
		return OrderResponse.from(order);
	}

	@Transactional
	public OrderResponse cancelOrder(String email, Long id) {
		User user = authService.findUser(email);
		Order order = orderRepository.findForUpdate(id, user.getId()).orElseThrow(this::orderNotFound);
		if (order.getStatus() != OrderStatus.PENDING) {
			throw new ApiException(HttpStatus.CONFLICT, "Chỉ hủy được đơn hàng đang chờ xác nhận");
		}

		cancel(order, true);
		return OrderResponse.from(order);
	}

	@Transactional(readOnly = true)
	public List<AdminOrderResponse> getAllOrders() {
		return orderRepository.findAllByOrderByIdDesc().stream()
				.map(AdminOrderResponse::from)
				.toList();
	}

	@Transactional
	public AdminOrderResponse updateStatus(Long id, OrderStatus status, boolean withoutGhn) {
		Order order = orderRepository.findByIdForUpdate(id).orElseThrow(this::orderNotFound);
		if (!canChangeStatus(order.getStatus(), status)) {
			throw new ApiException(HttpStatus.CONFLICT, "Không thể chuyển đơn hàng sang trạng thái này");
		}

		switch (status) {
			case CANCELLED -> cancel(order, true);
			default -> {
				if (status == OrderStatus.SHIPPING && !withoutGhn) {
					shippingService.createShipment(order);
				}
				order.setStatus(status);
			}
		}
		return AdminOrderResponse.from(order);
	}

	@Transactional
	public AdminOrderResponse updateFromShipping(Long id) {
		Order order = orderRepository.findByIdForUpdate(id).orElseThrow(this::orderNotFound);
		if (order.getStatus() != OrderStatus.SHIPPING || order.getShippingCode() == null) {
			throw new ApiException(HttpStatus.CONFLICT, "Đơn hàng này chưa có vận đơn GHN để cập nhật");
		}

		if (order.isArrived()) {
			throw new ApiException(HttpStatus.CONFLICT, "Đơn hàng đã giao tới nơi, đang chờ khách xác nhận");
		}

		changeShippingStatus(order, shippingService.getStatus(order.getShippingCode()));
		return AdminOrderResponse.from(order);
	}

	@Transactional
	public AdminOrderResponse finishDelivery(Long id, boolean success) {
		Order order = orderRepository.findByIdForUpdate(id).orElseThrow(this::orderNotFound);
		if (order.getStatus() != OrderStatus.SHIPPING || order.isArrived() || order.isLost()) {
			throw new ApiException(HttpStatus.CONFLICT, "Đơn hàng này không còn chờ giao");
		}
		changeShippingStatus(order, success ? "delivered" : "returned");
		return AdminOrderResponse.from(order);
	}

	@Transactional
	public void completeArrivedOrders() {
		orderRepository.completeArrivedOrders(LocalDateTime.now().minusDays(AUTO_COMPLETE_DAYS));
	}

	private void changeShippingStatus(Order order, String shippingStatus) {
		order.setShippingStatus(shippingStatus);
		if (shippingStatus.equals("delivered")) {
			order.setDeliveredAt(LocalDateTime.now());
		} else if (shippingStatus.equals("cancel") || shippingStatus.equals("returned")) {
			cancel(order, true);
		}
	}

	@Transactional
	public AdminOrderResponse reshipLostOrder(Long id) {
		Order order = findLostOrder(id);
		bookRepository.findAllForUpdate(order.getItems().stream().map(item -> item.getBook().getId()).toList());
		for (OrderItem item : order.getItems()) {
			Book book = item.getBook();
			if (item.getQuantity() > book.getStockQuantity()) {
				throw new ApiException(HttpStatus.CONFLICT, "Không đủ sách trong kho để giao lại");
			}
			book.setStockQuantity(book.getStockQuantity() - item.getQuantity());
		}

		String oldCode = order.getShippingCode();
		shippingService.createShipment(order);
		if (oldCode.equals(order.getShippingCode())) {
			throw new ApiException(HttpStatus.CONFLICT, "Chưa cấu hình GHN nên không giao lại được");
		}
		return AdminOrderResponse.from(order);
	}

	@Transactional
	public AdminOrderResponse cancelLostOrder(Long id) {
		Order order = findLostOrder(id);
		cancel(order, false);
		return AdminOrderResponse.from(order);
	}

	private Order findLostOrder(Long id) {
		Order order = orderRepository.findByIdForUpdate(id).orElseThrow(this::orderNotFound);
		if (order.getStatus() != OrderStatus.SHIPPING || !order.isLost()) {
			throw new ApiException(HttpStatus.CONFLICT, "Chỉ áp dụng cho đơn hàng bị mất hoặc hỏng khi vận chuyển");
		}
		return order;
	}

	private boolean canChangeStatus(OrderStatus current, OrderStatus next) {
		return switch (next) {
			case CONFIRMED -> current == OrderStatus.PENDING;
			case SHIPPING -> current == OrderStatus.CONFIRMED;
			case CANCELLED -> current == OrderStatus.PENDING || current == OrderStatus.CONFIRMED;
			case PENDING, DELIVERED -> false;
		};
	}

	private void cancel(Order order, boolean restoreStock) {
		bookRepository.findAllForUpdate(order.getItems().stream().map(item -> item.getBook().getId()).toList());
		for (OrderItem item : order.getItems()) {
			Book book = item.getBook();
			if (restoreStock) {
				book.setStockQuantity(book.getStockQuantity() + item.getQuantity());
			}
			interactionService.removeLastPurchase(order.getUser(), book);
		}
		order.setStatus(OrderStatus.CANCELLED);
		walletService.changeBalance(order, order.getWalletAmount(), WalletTransactionType.ORDER_CANCELLED);
	}

	@Transactional
	public OrderResponse confirmReceived(String email, Long id) {
		User user = authService.findUser(email);
		Order order = orderRepository.findForUpdate(id, user.getId()).orElseThrow(this::orderNotFound);
		if (order.getStatus() != OrderStatus.SHIPPING || !order.isArrived()) {
			throw new ApiException(HttpStatus.CONFLICT, "Chỉ xác nhận được khi shipper đã giao hàng tới");
		}
		order.setStatus(OrderStatus.DELIVERED);
		return OrderResponse.from(order);
	}

	private ApiException orderNotFound() {
		return new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng");
	}
}
