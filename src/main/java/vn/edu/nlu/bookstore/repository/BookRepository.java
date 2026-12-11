package vn.edu.nlu.bookstore.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.nlu.bookstore.entity.Book;
import vn.edu.nlu.bookstore.entity.Category;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;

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
}
