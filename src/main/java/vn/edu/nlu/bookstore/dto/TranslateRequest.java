package vn.edu.nlu.bookstore.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record TranslateRequest(
		@NotEmpty(message = "Thiếu nội dung cần dịch")
		@Size(max = 50, message = "Mỗi lần dịch tối đa 50 câu")
		List<@NotBlank(message = "Câu cần dịch không được để trống")
			 @Size(max = 450, message = "Mỗi câu dịch tối đa 450 ký tự") String> texts
) {
}
