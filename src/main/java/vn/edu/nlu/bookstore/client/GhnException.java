package vn.edu.nlu.bookstore.client;

import lombok.Getter;

@Getter
public class GhnException extends RuntimeException {

	private final String code;

	public GhnException(String code, String message) {
		super(message);
		this.code = code;
	}
}
