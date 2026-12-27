package vn.edu.nlu.bookstore.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "addresses")
@Getter
@Setter
@NoArgsConstructor
public class Address {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(name = "recipient_name", nullable = false, length = 150)
	private String recipientName;

	@Column(nullable = false, length = 20)
	private String phone;

	@Column(name = "address_line", nullable = false)
	private String addressLine;

	@Column(name = "province_code")
	private Integer provinceCode;

	@Column(length = 100)
	private String city;

	@Column(name = "ward_code")
	private Integer wardCode;

	@Column(length = 100)
	private String ward;

	@Column(name = "is_default", nullable = false)
	private Boolean isDefault = false;
}
