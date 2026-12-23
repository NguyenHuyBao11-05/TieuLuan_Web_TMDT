package vn.edu.nlu.bookstore.dto;

import vn.edu.nlu.bookstore.entity.Address;

public record AddressResponse(
		Long id,
		String recipientName,
		String phone,
		String addressLine,
		String city,
		Boolean isDefault
) {
	public static AddressResponse from(Address address) {
		return new AddressResponse(address.getId(), address.getRecipientName(), address.getPhone(),
				address.getAddressLine(), address.getCity(), address.getIsDefault());
	}
}
