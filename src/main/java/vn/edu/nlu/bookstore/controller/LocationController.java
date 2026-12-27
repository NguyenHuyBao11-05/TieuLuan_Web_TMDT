package vn.edu.nlu.bookstore.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nlu.bookstore.dto.LocationResponse;
import vn.edu.nlu.bookstore.service.LocationService;

import java.util.List;

@RestController
@RequestMapping("/api/provinces")
@RequiredArgsConstructor
public class LocationController {

	private final LocationService locationService;

	@GetMapping
	public List<LocationResponse> getProvinces() {
		return locationService.getProvinces();
	}

	@GetMapping("/{code}/wards")
	public List<LocationResponse> getWards(@PathVariable Integer code) {
		return locationService.getWards(code);
	}
}
