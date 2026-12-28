package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import vn.edu.nlu.bookstore.dto.ReturnCreateRequest;
import vn.edu.nlu.bookstore.dto.ReturnItemRequest;
import vn.edu.nlu.bookstore.dto.ReturnResponse;
import vn.edu.nlu.bookstore.entity.Book;
import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.OrderItem;
import vn.edu.nlu.bookstore.entity.ReturnItem;
import vn.edu.nlu.bookstore.entity.ReturnRequest;
import vn.edu.nlu.bookstore.entity.ReturnStatus;
import vn.edu.nlu.bookstore.entity.Role;
import vn.edu.nlu.bookstore.entity.User;
import vn.edu.nlu.bookstore.entity.WalletTransactionType;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.BookRepository;
import vn.edu.nlu.bookstore.repository.OrderRepository;
import vn.edu.nlu.bookstore.repository.ReturnRequestRepository;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReturnService {

	private static final int MAX_IMAGES = 5;

	private final ReturnRequestRepository returnRequestRepository;
	private final OrderRepository orderRepository;
	private final BookRepository bookRepository;
	private final AuthService authService;
	private final ImageService imageService;
	private final ShippingService shippingService;
	private final WalletService walletService;

	@Transactional(readOnly = true)
	public List<ReturnResponse> getReturns(String email, Long orderId) {
		User user = authService.findUser(email);
		Order order = orderRepository.findByIdAndUserId(orderId, user.getId()).orElseThrow(this::orderNotFound);
		return returnRequestRepository.findByOrderIdOrderByIdDesc(order.getId()).stream()
				.map(ReturnResponse::from)
				.toList();
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	public ReturnResponse createReturn(String email, Long orderId, ReturnCreateRequest data, List<MultipartFile> images) {
		User user = authService.findUser(email);
		Order order = orderRepository.findForUpdate(orderId, user.getId()).orElseThrow(this::orderNotFound);
		if (!order.canReturn()) {
			throw new ApiException(HttpStatus.CONFLICT, "Chỉ trả được hàng trong 7 ngày sau khi nhận");
		}
		if (images == null || images.isEmpty() || images.size() > MAX_IMAGES) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Vui lòng gửi từ 1 đến 5 ảnh minh chứng");
		}
		images.forEach(imageService::getExtension);

		ReturnRequest request = new ReturnRequest();
		request.setOrder(order);
		request.setReason(data.reason());
		request.setDescription(data.description() == null || data.description().isBlank() ? null : data.description().trim());

		Map<Long, Integer> returned = countReturnedBooks(orderId);
		BigDecimal refundAmount = BigDecimal.ZERO;
		for (ReturnItemRequest itemRequest : data.items()) {
			OrderItem orderItem = order.getItems().stream()
					.filter(item -> item.getBook().getId().equals(itemRequest.bookId()))
					.findFirst()
					.orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Sách không có trong đơn hàng"));
			int total = returned.merge(itemRequest.bookId(), itemRequest.quantity(), Integer::sum);
			if (itemRequest.quantity() > orderItem.getQuantity() || total > orderItem.getQuantity()) {
				throw new ApiException(HttpStatus.CONFLICT, "Số lượng trả vượt quá số lượng đã mua");
			}

			ReturnItem item = new ReturnItem();
			item.setReturnRequest(request);
			item.setOrderItem(orderItem);
			item.setQuantity(itemRequest.quantity());
			request.getItems().add(item);
			refundAmount = refundAmount.add(orderItem.getUnitPrice().multiply(BigDecimal.valueOf(itemRequest.quantity())));
		}
		request.setRefundAmount(refundAmount);

		for (MultipartFile image : images) {
			request.getImages().add(imageService.save(image));
		}
		return ReturnResponse.from(returnRequestRepository.save(request));
	}

	private Map<Long, Integer> countReturnedBooks(Long orderId) {
		Map<Long, Integer> returned = new HashMap<>();
		for (ReturnRequest request : returnRequestRepository.findByOrderIdOrderByIdDesc(orderId)) {
			if (request.getStatus() == ReturnStatus.REJECTED || request.getStatus() == ReturnStatus.CANCELLED) {
				continue;
			}
			for (ReturnItem item : request.getItems()) {
				returned.merge(item.getOrderItem().getBook().getId(), item.getQuantity(), Integer::sum);
			}
		}
		return returned;
	}

	@Transactional
	public ReturnResponse cancelReturn(String email, Long id) {
		ReturnRequest request = findOwnReturn(email, id);
		checkStatus(request, ReturnStatus.PENDING);
		request.setStatus(ReturnStatus.CANCELLED);
		return ReturnResponse.from(request);
	}

	@Transactional
	public ReturnResponse saveCustomerShippingCode(String email, Long id, String shippingCode) {
		ReturnRequest request = findOwnReturn(email, id);
		checkStatus(request, ReturnStatus.APPROVED);
		if (request.getShippingCode() != null) {
			throw new ApiException(HttpStatus.CONFLICT, "Yêu cầu này đã có vận đơn GHN");
		}
		request.setCustomerShippingCode(shippingCode.trim());
		return ReturnResponse.from(request);
	}

	@Transactional(readOnly = true)
	public Resource getImage(String email, String fileName) {
		User user = authService.findUser(email);
		return returnRequestRepository.findByImage(fileName)
				.filter(request -> user.getRole() == Role.ADMIN || request.getOrder().getUser().getId().equals(user.getId()))
				.map(request -> imageService.load(fileName))
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh"));
	}

	@Transactional(readOnly = true)
	public List<ReturnResponse> getAllReturns() {
		return returnRequestRepository.findAllByOrderByIdDesc().stream()
				.map(ReturnResponse::from)
				.toList();
	}

	@Transactional
	public ReturnResponse approve(Long id, boolean withoutGhn) {
		ReturnRequest request = findReturn(id);
		checkStatus(request, ReturnStatus.PENDING);
		if (!withoutGhn) {
			shippingService.createReturnShipment(request);
		}
		request.setStatus(ReturnStatus.APPROVED);
		return ReturnResponse.from(request);
	}

	@Transactional
	public ReturnResponse reject(Long id, String reason) {
		ReturnRequest request = findReturn(id);
		checkStatus(request, ReturnStatus.PENDING, ReturnStatus.APPROVED);
		request.setRejectReason(reason.trim());
		request.setStatus(ReturnStatus.REJECTED);
		return ReturnResponse.from(request);
	}

	@Transactional
	public ReturnResponse refund(Long id, boolean restoreStock) {
		ReturnRequest request = findReturn(id);
		checkStatus(request, ReturnStatus.APPROVED);
		if (restoreStock) {
			bookRepository.findAllForUpdate(request.getItems().stream()
					.map(item -> item.getOrderItem().getBook().getId())
					.toList());
			for (ReturnItem item : request.getItems()) {
				Book book = item.getOrderItem().getBook();
				book.setStockQuantity(book.getStockQuantity() + item.getQuantity());
			}
		}
		request.setStatus(ReturnStatus.REFUNDED);
		walletService.changeBalance(request.getOrder(), request.getRefundAmount(), WalletTransactionType.RETURN_REFUND);
		return ReturnResponse.from(request);
	}

	@Transactional
	public ReturnResponse updateFromShipping(Long id) {
		ReturnRequest request = findReturn(id);
		if (request.getStatus() != ReturnStatus.APPROVED || request.getShippingCode() == null) {
			throw new ApiException(HttpStatus.CONFLICT, "Yêu cầu này chưa có vận đơn GHN để cập nhật");
		}
		request.setShippingStatus(shippingService.getStatus(request.getShippingCode()));
		return ReturnResponse.from(request);
	}

	private ReturnRequest findReturn(Long id) {
		return returnRequestRepository.findByIdForUpdate(id).orElseThrow(this::returnNotFound);
	}

	private ReturnRequest findOwnReturn(String email, Long id) {
		User user = authService.findUser(email);
		return returnRequestRepository.findByIdForUpdate(id)
				.filter(request -> request.getOrder().getUser().getId().equals(user.getId()))
				.orElseThrow(this::returnNotFound);
	}

	private void checkStatus(ReturnRequest request, ReturnStatus... allowed) {
		if (!List.of(allowed).contains(request.getStatus())) {
			throw new ApiException(HttpStatus.CONFLICT, "Yêu cầu trả hàng đã được xử lý, vui lòng tải lại trang");
		}
	}

	private ApiException orderNotFound() {
		return new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng");
	}

	private ApiException returnNotFound() {
		return new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu trả hàng");
	}
}
