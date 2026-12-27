package vn.edu.nlu.bookstore.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nlu.bookstore.dto.TranslateRequest;
import vn.edu.nlu.bookstore.service.TranslationService;

import java.util.Map;

@RestController
@RequestMapping("/api/translations")
@RequiredArgsConstructor
public class TranslationController {

	private final TranslationService translationService;

	@PostMapping
	public Map<String, String> translate(@Valid @RequestBody TranslateRequest request) {
		return translationService.translate(request.texts());
	}
}
