package vn.edu.nlu.bookstore.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import vn.edu.nlu.bookstore.entity.ReturnReason;

import java.util.List;

public record ReturnCreateRequest(
		@NotEmpty(message = "Vui lòng chọn sách cần trả")
		List<@NotNull @Valid ReturnItemRequest> items,

		@NotNull(message = "Vui lòng chọn lý do trả hàng")
		ReturnReason reason,

		@Size(max = 500, message = "Mô tả tối đa 500 ký tự")
		String description
) {
}
