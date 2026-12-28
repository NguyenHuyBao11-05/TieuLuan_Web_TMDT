package vn.edu.nlu.bookstore.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.nlu.bookstore.entity.Role;
import vn.edu.nlu.bookstore.entity.User;

import java.math.BigDecimal;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

	Optional<User> findByEmail(String email);

	boolean existsByEmail(String email);

	long countByRole(Role role);

	@Modifying
	@Query("UPDATE User u SET u.walletBalance = u.walletBalance + :amount WHERE u.id = :id AND u.walletBalance + :amount >= 0")
	int changeWalletBalance(@Param("id") Long id, @Param("amount") BigDecimal amount);
}
