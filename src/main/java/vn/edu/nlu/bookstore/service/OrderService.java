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
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.BookRepository;
import vn.edu.nlu.bookstore.repository.CartItemRepository;
import vn.edu.nlu.bookstore.repository.OrderRepository;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

	private final OrderRepository orderRepository;
	private final CartItemRepository cartItemRepository;
	private final BookRepository bookRepository;
	private final AddressService addressService;
	private final AuthService authService;
	private final InteractionService interactionService;
	private final ShippingService shippingService;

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
		orderRepository.save(order);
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

		restoreStock(order);
		order.setStatus(OrderStatus.CANCELLED);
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

		if (status == OrderStatus.CANCELLED) {
			restoreStock(order);
		}
		if (status == OrderStatus.SHIPPING && !withoutGhn) {
			shippingService.createShipment(order);
		}
		order.setStatus(status);
		return AdminOrderResponse.from(order);
	}

	@Transactional
	public AdminOrderResponse updateFromShipping(Long id) {
		Order order = orderRepository.findByIdForUpdate(id).orElseThrow(this::orderNotFound);
		if (order.getStatus() != OrderStatus.SHIPPING || order.getShippingCode() == null) {
			throw new ApiException(HttpStatus.CONFLICT, "Đơn hàng này chưa có vận đơn GHN để cập nhật");
		}

		String shippingStatus = shippingService.getStatus(order.getShippingCode());
		order.setShippingStatus(shippingStatus);
		if (shippingStatus.equals("delivered")) {
			order.setStatus(OrderStatus.DELIVERED);
		} else if (shippingStatus.equals("cancel") || shippingStatus.equals("returned")) {
			restoreStock(order);
			order.setStatus(OrderStatus.CANCELLED);
		}
		return AdminOrderResponse.from(order);
	}

	private boolean canChangeStatus(OrderStatus current, OrderStatus next) {
		return switch (next) {
			case CONFIRMED -> current == OrderStatus.PENDING;
			case SHIPPING -> current == OrderStatus.CONFIRMED;
			case DELIVERED -> current == OrderStatus.SHIPPING;
			case CANCELLED -> current == OrderStatus.PENDING || current == OrderStatus.CONFIRMED;
			case PENDING -> false;
		};
	}

	private void restoreStock(Order order) {
		bookRepository.findAllForUpdate(order.getItems().stream().map(item -> item.getBook().getId()).toList());
		for (OrderItem item : order.getItems()) {
			Book book = item.getBook();
			book.setStockQuantity(book.getStockQuantity() + item.getQuantity());
			interactionService.removeLastPurchase(order.getUser(), book);
		}
	}

	@Transactional
	public OrderResponse confirmReceived(String email, Long id) {
		User user = authService.findUser(email);
		Order order = orderRepository.findForUpdate(id, user.getId()).orElseThrow(this::orderNotFound);
		if (order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.DELIVERED) {
			throw new ApiException(HttpStatus.CONFLICT, "Đơn hàng đã hủy hoặc đã giao");
		}
		order.setStatus(OrderStatus.DELIVERED);
		return OrderResponse.from(order);
	}

	private ApiException orderNotFound() {
		return new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng");
	}
}
