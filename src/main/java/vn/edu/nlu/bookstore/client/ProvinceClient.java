package vn.edu.nlu.bookstore.client;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import vn.edu.nlu.bookstore.exception.ApiException;

import java.time.Duration;
import java.util.List;

@Slf4j
@Component
public class ProvinceClient {

	private final RestClient restClient;
	private List<ProvinceData> provinces = List.of();

	public ProvinceClient(@Value("${app.province.url}") String url) {
		SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
		factory.setConnectTimeout(Duration.ofSeconds(5));
		factory.setReadTimeout(Duration.ofSeconds(15));
		this.restClient = RestClient.builder().baseUrl(url).requestFactory(factory).build();
	}

	public synchronized List<ProvinceData> getProvinces() {
		if (provinces.isEmpty()) {
			provinces = loadProvinces();
		}
		return provinces;
	}

	private List<ProvinceData> loadProvinces() {
		try {
			List<ProvinceData> data = restClient.get()
					.uri("/?depth=2")
					.retrieve()
					.body(new ParameterizedTypeReference<>() {
					});
			if (data != null && !data.isEmpty()) {
				return data;
			}
		} catch (RestClientException ex) {
			log.warn("Goi API tinh thanh that bai: {}", ex.getMessage());
		}
		throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Không tải được danh sách tỉnh thành, vui lòng thử lại sau");
	}

	public record ProvinceData(Integer code, String name, List<WardData> wards) {
	}

	public record WardData(Integer code, String name) {
	}
}
