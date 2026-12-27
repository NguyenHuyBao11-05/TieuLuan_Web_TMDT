package vn.edu.nlu.bookstore.client;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.HtmlUtils;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Slf4j
@Component
public class TranslationClient {

	private static final Duration PAUSE_WHEN_OUT_OF_QUOTA = Duration.ofHours(1);
	private static final String CONTEXT = "Trang web nhà sách trực tuyến";
	private static final String MACHINE_TRANSLATION = "MT!";

	private final RestClient restClient;
	private volatile Instant pausedUntil = Instant.EPOCH;

	public TranslationClient(@Value("${app.translation.url}") String url) {
		SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
		factory.setConnectTimeout(Duration.ofSeconds(5));
		factory.setReadTimeout(Duration.ofSeconds(10));
		this.restClient = RestClient.builder().baseUrl(url).requestFactory(factory).build();
	}

	public List<String> translate(List<String> texts) {
		if (Instant.now().isBefore(pausedUntil)) {
			return List.of();
		}

		try {
			MyMemoryResponse response = restClient.get()
					.uri("/get?q={text}&langpair={languages}", CONTEXT + "\n" + String.join("\n", texts), "vi|en")
					.retrieve()
					.body(MyMemoryResponse.class);
			return readResult(texts, response);
		} catch (HttpClientErrorException.TooManyRequests ex) {
			pause();
		} catch (RestClientException ex) {
			log.warn("Goi API dich that bai: {}", ex.getMessage());
		}
		return List.of();
	}

	private List<String> readResult(List<String> texts, MyMemoryResponse response) {
		if (response == null || response.matches() == null) {
			return List.of();
		}
		if ("429".equals(response.responseStatus()) || Boolean.TRUE.equals(response.quotaFinished())) {
			pause();
			return List.of();
		}

		List<String> lines = response.matches().stream()
				.filter(match -> MACHINE_TRANSLATION.equals(match.createdBy()))
				.findFirst()
				.map(match -> HtmlUtils.htmlUnescape(match.translation()).lines().map(String::trim).toList())
				.orElse(List.of());
		if (lines.size() != texts.size() + 1) {
			log.warn("API dich tra ve {} dong, can {} dong", lines.size(), texts.size() + 1);
			return List.of();
		}
		return lines.subList(1, lines.size());
	}

	private void pause() {
		pausedUntil = Instant.now().plus(PAUSE_WHEN_OUT_OF_QUOTA);
		log.warn("API dich da het luot mien phi trong ngay, tam dung goi trong 1 gio");
	}

	private record MyMemoryResponse(String responseStatus, Boolean quotaFinished, List<Match> matches) {
	}

	private record Match(String translation, @JsonProperty("created-by") String createdBy) {
	}
}
