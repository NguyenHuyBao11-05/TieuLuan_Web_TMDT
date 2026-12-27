package vn.edu.nlu.bookstore.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nlu.bookstore.entity.Translation;

import java.util.Collection;
import java.util.List;

public interface TranslationRepository extends JpaRepository<Translation, Long> {

	List<Translation> findBySourceTextIn(Collection<String> sourceTexts);

	@Transactional
	@Modifying
	@Query(value = "INSERT IGNORE INTO translations (source_text, translated_text) VALUES (:source, :translated)", nativeQuery = true)
	void saveIfAbsent(@Param("source") String source, @Param("translated") String translated);
}
