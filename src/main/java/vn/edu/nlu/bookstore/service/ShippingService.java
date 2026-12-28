package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import vn.edu.nlu.bookstore.client.GhnClient;
import vn.edu.nlu.bookstore.client.GhnClient.Shipment;
import vn.edu.nlu.bookstore.client.GhnException;
import vn.edu.nlu.bookstore.client.ProvinceClient;
import vn.edu.nlu.bookstore.dto.ShippingFeeResponse;
import vn.edu.nlu.bookstore.entity.Address;
import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.ReturnRequest;
import vn.edu.nlu.bookstore.entity.User;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.CartItemRepository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ShippingService {

	private static final BigDecimal DEFAULT_FEE = new BigDecimal("30000");
	private static final int NEARBY_WARDS = 7;

	private final GhnClient ghnClient;
	private final ProvinceClient provinceClient;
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

		if (!ghnClient.isEnabled()) {
			log.warn("Chua khai bao GHN_TOKEN hoac GHN_SHOP_ID nen dung phi co dinh");
			return new ShippingFeeResponse(DEFAULT_FEE, null, true, false, weight);
		}

		try {
			Shipment shipment = ghnClient.preview(ward, city, weight);
			return new ShippingFeeResponse(BigDecimal.valueOf(shipment.fee()), shipment.expectedDelivery(), false, false, weight);
		} catch (GhnException ex) {
			log.warn("Khong tinh duoc phi GHN: {}", ex.getMessage());
			if (ex.getCode() != null) {
				return estimateFee(ward, city, weight);
			}
		}
		return new ShippingFeeResponse(DEFAULT_FEE, null, true, false, weight);
	}

	private ShippingFeeResponse estimateFee(String ward, String city, int weight) {
		for (String nearbyWard : findNearbyWards(ward, city)) {
			try {
				Shipment shipment = ghnClient.preview(nearbyWard, city, weight);
				return new ShippingFeeResponse(BigDecimal.valueOf(shipment.fee()), shipment.expectedDelivery(), false, true, weight);
			} catch (GhnException ex) {
				log.warn("Khong uoc tinh duoc phi theo {}: {}", nearbyWard, ex.getMessage());
				if (ex.getCode() == null) {
					break;
				}
			}
		}
		return new ShippingFeeResponse(DEFAULT_FEE, null, true, false, weight);
	}

	private List<String> findNearbyWards(String ward, String city) {
		List<String> wards = getWards(city);
		List<String> nearbyWards = new ArrayList<>();
		int index = wards.indexOf(ward);
		if (index == -1) {
			return nearbyWards;
		}
		for (int i = 1; i <= NEARBY_WARDS; i++) {
			if (index - i >= 0) {
				nearbyWards.add(wards.get(index - i));
			}
			if (index + i < wards.size()) {
				nearbyWards.add(wards.get(index + i));
			}
		}
		return nearbyWards;
	}

	private List<String> getWards(String city) {
		try {
			return provinceClient.getProvinces().stream()
					.filter(province -> province.name().equals(city))
					.flatMap(province -> province.wards().stream())
					.map(ProvinceClient.WardData::name)
					.toList();
		} catch (ApiException ex) {
			return List.of();
		}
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

	public void createReturnShipment(ReturnRequest request) {
		if (!ghnClient.isEnabled() || request.getOrder().getWard() == null) {
			return;
		}

		int weight = request.getItems().stream()
				.mapToInt(item -> item.getQuantity() * item.getOrderItem().getBook().getWeight())
				.sum();
		try {
			Shipment shipment = ghnClient.createReturnShipment(request, weight);
			request.setShippingCode(shipment.code());
			request.setShippingStatus("ready_to_pick");
		} catch (GhnException ex) {
			log.warn("Khong tao duoc van don tra hang {}: {}", request.getId(), ex.getMessage());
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
