package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import vn.edu.nlu.bookstore.client.GhnClient;
import vn.edu.nlu.bookstore.client.GhnClient.Shipment;
import vn.edu.nlu.bookstore.client.GhnException;
import vn.edu.nlu.bookstore.dto.ShippingFeeResponse;
import vn.edu.nlu.bookstore.entity.Address;
import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.User;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.CartItemRepository;

import java.math.BigDecimal;

@Slf4j
@Service
@RequiredArgsConstructor
public class ShippingService {

	private static final BigDecimal DEFAULT_FEE = new BigDecimal("30000");

	private final GhnClient ghnClient;
	private final CartItemRepository cartItemRepository;
	private final AddressService addressService;
	private final AuthService authService;

	public ShippingFeeResponse calculateFee(String email, Long addressId) {
		User user = authService.findUser(email);
		Address address = addressService.findAddress(user, addressId);
		if (address.getWardCode() == null) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Địa chỉ chưa có phường/xã, vui lòng cập nhật lại địa chỉ");
		}
		return calculateFee(user, address.getWard(), address.getCity());
	}

	public ShippingFeeResponse calculateFee(String email, String ward, String city) {
		return calculateFee(authService.findUser(email), ward, city);
	}

	private ShippingFeeResponse calculateFee(User user, String ward, String city) {
		Integer weight = cartItemRepository.sumWeight(user.getId());
		if (weight == null) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "Giỏ hàng đang trống");
		}

		if (ghnClient.isEnabled()) {
			try {
				Shipment shipment = ghnClient.preview(ward, city, weight);
				return new ShippingFeeResponse(BigDecimal.valueOf(shipment.fee()), shipment.expectedDelivery(), false, weight);
			} catch (GhnException ex) {
				log.warn("Khong tinh duoc phi GHN: {}", ex.getMessage());
			}
		}
		return new ShippingFeeResponse(DEFAULT_FEE, null, true, weight);
	}

	public void createShipment(Order order) {
		if (!ghnClient.isEnabled() || order.getWard() == null) {
			return;
		}

		int weight = order.getItems().stream()
				.mapToInt(item -> item.getQuantity() * item.getBook().getWeight())
				.sum();
		try {
			Shipment shipment = ghnClient.createShipment(order, weight);
			order.setShippingCode(shipment.code());
			order.setShippingStatus("ready_to_pick");
			order.setExpectedDelivery(shipment.expectedDelivery());
		} catch (GhnException ex) {
			log.warn("Khong tao duoc van don cho don hang {}: {}", order.getId(), ex.getMessage());
			throw new ApiException(HttpStatus.UNPROCESSABLE_CONTENT, "Không tạo được vận đơn GHN, vui lòng thử lại sau");
		}
	}

	public String getStatus(String shippingCode) {
		try {
			return ghnClient.getStatus(shippingCode);
		} catch (GhnException ex) {
			log.warn("Khong lay duoc trang thai van don {}: {}", shippingCode, ex.getMessage());
			throw new ApiException(HttpStatus.BAD_GATEWAY, "Không lấy được trạng thái từ GHN, vui lòng thử lại sau");
		}
	}
}
