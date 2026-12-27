package vn.edu.nlu.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import vn.edu.nlu.bookstore.client.TranslationClient;
import vn.edu.nlu.bookstore.entity.Translation;
import vn.edu.nlu.bookstore.repository.TranslationRepository;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TranslationService {

	private static final int MAX_GROUP_LENGTH = 450;
	private static final String PLACEHOLDER = "{0}";

	private final TranslationRepository translationRepository;
	private final TranslationClient translationClient;

	public Map<String, String> translate(List<String> texts) {
		Map<String, String> result = new HashMap<>();
		for (Translation translation : translationRepository.findBySourceTextIn(texts)) {
			result.put(translation.getSourceText(), translation.getTranslatedText());
		}

		List<String> missingTexts = texts.stream()
				.distinct()
				.filter(text -> !result.containsKey(text) && !text.contains("\n"))
				.toList();
		for (List<String> group : splitGroups(missingTexts)) {
			translateGroup(group, result);
		}
		return result;
	}

	private void translateGroup(List<String> group, Map<String, String> result) {
		List<String> translated = translationClient.translate(group);
		for (int i = 0; i < translated.size(); i++) {
			String source = group.get(i);
			String target = translated.get(i);
			if (target.isEmpty() || source.contains(PLACEHOLDER) != target.contains(PLACEHOLDER)) {
				continue;
			}
			translationRepository.saveIfAbsent(source, target);
			result.put(source, target);
		}
	}

	private List<List<String>> splitGroups(List<String> texts) {
		List<List<String>> groups = new ArrayList<>();
		List<String> group = new ArrayList<>();
		int length = 0;
		for (String text : texts) {
			if (!group.isEmpty() && length + text.length() > MAX_GROUP_LENGTH) {
				groups.add(group);
				group = new ArrayList<>();
				length = 0;
			}
			group.add(text);
			length += text.length() + 1;
		}
		if (!group.isEmpty()) {
			groups.add(group);
		}
		return groups;
	}
}
