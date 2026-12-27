package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.Address;

public record AddressResponse(
		Long id,
		String recipientName,
		String phone,
		String addressLine,
		Integer provinceCode,
		String city,
		Integer wardCode,
		String ward,
		Boolean isDefault
) {
	public static AddressResponse from(Address address) {
		return new AddressResponse(address.getId(), address.getRecipientName(), address.getPhone(),
				address.getAddressLine(), address.getProvinceCode(), address.getCity(),
				address.getWardCode(), address.getWard(), address.getIsDefault());
	}
}
