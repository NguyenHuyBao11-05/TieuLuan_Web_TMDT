package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nlu.bookstore.client.ProvinceClient.ProvinceData;
import vn.edu.nlu.bookstore.client.ProvinceClient.WardData;
import vn.edu.nlu.bookstore.dto.AddressRequest;
import vn.edu.nlu.bookstore.dto.AddressResponse;
import vn.edu.nlu.bookstore.entity.Address;
import vn.edu.nlu.bookstore.entity.User;
import vn.edu.nlu.bookstore.exception.ApiException;
import vn.edu.nlu.bookstore.repository.AddressRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AddressService {

	private final AddressRepository addressRepository;
	private final AuthService authService;
	private final LocationService locationService;

	@Transactional(readOnly = true)
	public List<AddressResponse> getAddresses(String email) {
		User user = authService.findUser(email);
		return findAddresses(user).stream().map(AddressResponse::from).toList();
	}

	@Transactional
	public AddressResponse createAddress(String email, AddressRequest request) {
		User user = authService.findUser(email);
		List<Address> addresses = findAddresses(user);

		Address address = new Address();
		address.setUser(user);
		copyData(address, request);
		if (addresses.isEmpty() || Boolean.TRUE.equals(request.isDefault())) {
			setDefault(address, addresses);
		}
		return AddressResponse.from(addressRepository.save(address));
	}

	@Transactional
	public AddressResponse updateAddress(String email, Long id, AddressRequest request) {
		User user = authService.findUser(email);
		Address address = findAddress(user, id);
		copyData(address, request);
		if (Boolean.TRUE.equals(request.isDefault())) {
			setDefault(address, findAddresses(user));
		}
		return AddressResponse.from(address);
	}

	@Transactional
	public void deleteAddress(String email, Long id) {
		User user = authService.findUser(email);
		Address address = findAddress(user, id);
		addressRepository.delete(address);

		if (address.getIsDefault()) {
			addressRepository.flush();
			findAddresses(user).stream().findFirst().ifPresent(other -> other.setIsDefault(true));
		}
	}

	public Address findAddress(User user, Long id) {
		return addressRepository.findByIdAndUserId(id, user.getId())
				.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy địa chỉ"));
	}

	private List<Address> findAddresses(User user) {
		return addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(user.getId());
	}

	private void setDefault(Address address, List<Address> addresses) {
		addresses.forEach(other -> other.setIsDefault(false));
		address.setIsDefault(true);
	}

	private void copyData(Address address, AddressRequest request) {
		ProvinceData province = locationService.findProvince(request.provinceCode());
		WardData ward = locationService.findWard(province, request.wardCode());

		address.setRecipientName(request.recipientName().trim());
		address.setPhone(request.phone().trim());
		address.setAddressLine(request.addressLine().trim());
		address.setProvinceCode(province.code());
		address.setCity(province.name());
		address.setWardCode(ward.code());
		address.setWard(ward.name());
	}
}
