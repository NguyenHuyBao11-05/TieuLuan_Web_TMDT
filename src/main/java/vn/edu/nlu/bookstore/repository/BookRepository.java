package vn.edu.nlu.bookstore.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.nlu.bookstore.entity.Book;
import vn.edu.nlu.bookstore.entity.Category;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {

	@Query("""
			SELECT DISTINCT b FROM Book b
			LEFT JOIN b.author a
			LEFT JOIN b.categories c
			WHERE (:keyword IS NULL OR b.title LIKE CONCAT('%', :keyword, '%') OR a.name LIKE CONCAT('%', :keyword, '%'))
			AND (:categorySlug IS NULL OR c.slug = :categorySlug)
			AND (:minPrice IS NULL OR b.price >= :minPrice)
			AND (:maxPrice IS NULL OR b.price < :maxPrice)
			""")
	Page<Book> search(@Param("keyword") String keyword,
					  @Param("categorySlug") String categorySlug,
					  @Param("minPrice") BigDecimal minPrice,
					  @Param("maxPrice") BigDecimal maxPrice,
					  Pageable pageable);

	List<Book> findDistinctByCategoriesInAndIdNot(Collection<Category> categories, Long id, Pageable pageable);

	long countByCategoriesId(Long categoryId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT b FROM Book b WHERE b.id = :id")
	Optional<Book> findByIdForUpdate(@Param("id") Long id);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT b FROM Book b WHERE b.id IN :ids ORDER BY b.id")
	List<Book> findAllForUpdate(@Param("ids") Collection<Long> ids);
}
