package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import vn.edu.nlu.bookstore.client.ProvinceClient;
import vn.edu.nlu.bookstore.client.ProvinceClient.ProvinceData;
import vn.edu.nlu.bookstore.client.ProvinceClient.WardData;
import vn.edu.nlu.bookstore.dto.LocationResponse;
import vn.edu.nlu.bookstore.exception.ApiException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LocationService {

	private final ProvinceClient provinceClient;

	public List<LocationResponse> getProvinces() {
		return provinceClient.getProvinces().stream()
				.map(province -> new LocationResponse(province.code(), province.name()))
				.toList();
	}

	public List<LocationResponse> getWards(Integer provinceCode) {
		return findProvince(provinceCode).wards().stream()
				.map(ward -> new LocationResponse(ward.code(), ward.name()))
				.toList();
	}

	public ProvinceData findProvince(Integer provinceCode) {
		return provinceClient.getProvinces().stream()
				.filter(province -> province.code().equals(provinceCode))
				.findFirst()
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy tỉnh/thành phố"));
	}

	public WardData findWard(ProvinceData province, Integer wardCode) {
		return province.wards().stream()
				.filter(ward -> ward.code().equals(wardCode))
				.findFirst()
				.orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Phường/xã không thuộc tỉnh/thành phố đã chọn"));
	}
}
