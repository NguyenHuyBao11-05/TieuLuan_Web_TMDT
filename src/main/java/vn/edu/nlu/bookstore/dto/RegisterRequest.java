package vn.edu.nlu.bookstore.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
		@NotBlank(message = "Họ không được để trống")
		@Size(max = 100, message = "Họ tối đa 100 ký tự")
		@Pattern(regexp = "^[\\p{L}\\p{M} ]+$", message = "Họ chỉ gồm chữ cái, không có số hoặc ký tự đặc biệt")
		String lastName,

		@NotBlank(message = "Tên không được để trống")
		@Size(max = 50, message = "Tên tối đa 50 ký tự")
		@Pattern(regexp = "^[\\p{L}\\p{M} ]+$", message = "Tên chỉ gồm chữ cái, không có số hoặc ký tự đặc biệt")
		String firstName,

		@NotBlank(message = "Email không được để trống")
		@Size(max = 150, message = "Email tối đa 150 ký tự")
		@Email(message = "Email không hợp lệ")
		@Pattern(regexp = "^\\s*[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}\\s*$", message = "Email không hợp lệ")
		String email,

		@NotBlank(message = "Mật khẩu không được để trống")
		@Size(min = 8, max = 100, message = "Mật khẩu phải từ 8 đến 100 ký tự")
		@Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s]).*$", message = "Mật khẩu phải có chữ thường, chữ hoa, chữ số và ký tự đặc biệt")
		String password,

		@Pattern(regexp = "^\\s*(0[35789]\\d{8})?\\s*$", message = "Số điện thoại không hợp lệ (10 số, đầu 03, 05, 07, 08, 09)")
		String phone
) {
}
