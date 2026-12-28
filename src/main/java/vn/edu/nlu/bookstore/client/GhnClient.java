package vn.edu.nlu.bookstore.client;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import vn.edu.nlu.bookstore.entity.Order;
import vn.edu.nlu.bookstore.entity.ReturnRequest;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class GhnClient {

	private static final String SENDER_NAME = "BookStore";
	private static final String SENDER_ADDRESS = "Trường Đại học Nông Lâm TP.HCM, Khu phố 33";
	private static final String SENDER_WARD = "Phường Linh Xuân";
	private static final String SENDER_CITY = "Thành phố Hồ Chí Minh";
	private static final String SENDER_PHONE = "0900000000";
	private static final DateTimeFormatter ORDER_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
	private static final int HEAVY_WEIGHT = 20000;
	private static final int LENGTH = 25;
	private static final int WIDTH = 18;

	private final RestClient restClient;
	private final boolean enabled;

	public GhnClient(@Value("${app.ghn.url}") String url,
			@Value("${app.ghn.token}") String token,
			@Value("${app.ghn.shop-id}") String shopId) {
		SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
		factory.setConnectTimeout(Duration.ofSeconds(5));
		factory.setReadTimeout(Duration.ofSeconds(10));
		this.enabled = !token.isBlank() && !shopId.isBlank();
		this.restClient = RestClient.builder()
				.baseUrl(url)
				.requestFactory(factory)
				.defaultHeader("Token", token)
				.defaultHeader("ShopId", shopId)
				.build();
	}

	public boolean isEnabled() {
		return enabled;
	}

	public Shipment preview(String ward, String city, int weight) {
		Map<String, Object> body = createBody(ward, city, weight);
		body.put("to_name", "Khách hàng");
		body.put("to_phone", SENDER_PHONE);
		body.put("to_address", ward + ", " + city);
		return sendShipment("/v2/shipping-order/preview", body);
	}

	public Shipment createShipment(Order order, int weight) {
		String area = order.getWard() + ", " + order.getCity();
		String fullAddress = order.getAddressLine() + ", " + area;
		String note = "Địa chỉ: " + fullAddress;
		if (order.getNote() != null) {
			note += ". Ghi chú: " + order.getNote();
		}

		Map<String, Object> body = createBody(order.getWard(), order.getCity(), weight);
		body.put("client_order_code", createOrderCode(order));
		body.put("to_name", order.getRecipientName());
		body.put("to_phone", order.getPhone());
		body.put("to_address", fullAddress);
		body.put("cod_amount", order.getCodAmount().intValue());
		body.put("note", note);

		try {
			return sendShipment("/v2/shipping-order/create", body);
		} catch (GhnException ex) {
			if (!"TO_ADDRESS_CONFLICT".equals(ex.getCode())) {
				throw ex;
			}
			body.put("to_address", area);
			return sendShipment("/v2/shipping-order/create", body);
		}
	}

	private String createOrderCode(Order order) {
		String code = "DH" + order.getId() + "-" + order.getCreatedAt().format(ORDER_TIME);
		return order.getShippingCode() == null ? code : code + "-" + order.getShippingCode();
	}

	public Shipment createReturnShipment(ReturnRequest request, int weight) {
		Order order = request.getOrder();
		String area = order.getWard() + ", " + order.getCity();
		String fullAddress = order.getAddressLine() + ", " + area;

		Map<String, Object> body = createBody(SENDER_WARD, SENDER_CITY, weight);
		body.put("client_order_code", "TH" + request.getId() + "-" + request.getCreatedAt().format(ORDER_TIME));
		body.put("from_name", order.getRecipientName());
		body.put("from_phone", order.getPhone());
		body.put("from_address", fullAddress);
		body.put("from_ward_name", order.getWard());
		body.put("from_province_name", order.getCity());
		body.put("to_name", SENDER_NAME);
		body.put("to_phone", SENDER_PHONE);
		body.put("to_address", SENDER_ADDRESS);
		body.put("cod_amount", 0);
		body.put("note", "Trả hàng đơn #" + order.getId() + ". Địa chỉ lấy hàng: " + fullAddress);

		try {
			return sendShipment("/v2/shipping-order/create", body);
		} catch (GhnException ex) {
			if (!"FROM_ADDRESS_CONFLICT".equals(ex.getCode())) {
				throw ex;
			}
			body.put("from_address", area);
			return sendShipment("/v2/shipping-order/create", body);
		}
	}

	public String getStatus(String shippingCode) {
		try {
			GhnResponse<ShipmentDetail> response = restClient.get()
					.uri("/v2/shipping-order/detail?order_code={code}", shippingCode)
					.retrieve()
					.body(new ParameterizedTypeReference<>() {
					});
			return getData(response).status();
		} catch (RestClientException ex) {
			throw toGhnException(ex);
		}
	}

	private Map<String, Object> createBody(String ward, String city, int weight) {
		int height = Math.clamp(weight / 150, 2, 100);

		Map<String, Object> body = new HashMap<>();
		body.put("payment_type_id", 1);
		body.put("required_note", "CHOXEMHANGKHONGTHU");
		body.put("service_type_id", weight < HEAVY_WEIGHT ? 2 : 5);
		body.put("from_name", SENDER_NAME);
		body.put("from_address", SENDER_ADDRESS);
		body.put("from_ward_name", SENDER_WARD);
		body.put("from_province_name", SENDER_CITY);
		body.put("is_new_from_address", true);
		body.put("to_ward_name", ward);
		body.put("to_province_name", city);
		body.put("is_new_to_address", true);
		body.put("weight", weight);
		body.put("length", LENGTH);
		body.put("width", WIDTH);
		body.put("height", height);
		body.put("items", List.of(Map.of(
				"name", "Sách",
				"quantity", 1,
				"weight", weight,
				"length", LENGTH,
				"width", WIDTH,
				"height", height
		)));
		return body;
	}

	private Shipment sendShipment(String path, Map<String, Object> body) {
		try {
			GhnResponse<Shipment> response = restClient.post()
					.uri(path)
					.body(body)
					.retrieve()
					.body(new ParameterizedTypeReference<>() {
					});
			return getData(response);
		} catch (RestClientException ex) {
			throw toGhnException(ex);
		}
	}

	private <T> T getData(GhnResponse<T> response) {
		if (response == null || response.data() == null) {
			throw new GhnException(null, "GHN khong tra ve du lieu");
		}
		return response.data();
	}

	private GhnException toGhnException(RestClientException ex) {
		if (ex instanceof RestClientResponseException responseException) {
			try {
				GhnError error = responseException.getResponseBodyAs(GhnError.class);
				if (error != null) {
					return new GhnException(error.code(), error.message());
				}
			} catch (RuntimeException ignored) {
				return new GhnException(null, "GHN tra ve ma loi " + responseException.getStatusCode());
			}
		}
		return new GhnException(null, ex.getMessage());
	}

	public record Shipment(
			@JsonProperty("order_code") String code,
			@JsonProperty("total_fee") Integer fee,
			@JsonProperty("expected_delivery_time") Instant expectedDeliveryTime
	) {
		public LocalDate expectedDelivery() {
			return expectedDeliveryTime == null ? null
					: expectedDeliveryTime.atZone(ZoneId.of("Asia/Ho_Chi_Minh")).toLocalDate();
		}
	}

	private record ShipmentDetail(String status) {
	}

	private record GhnResponse<T>(T data) {
	}

	private record GhnError(@JsonProperty("code_message") String code, String message) {
	}
}
