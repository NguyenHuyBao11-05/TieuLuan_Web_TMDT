package vn.edu.nlu.bookstore.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.nlu.bookstore.entity.Address;

import java.util.List;
import java.util.Optional;

public interface AddressRepository extends JpaRepository<Address, Long> {

	List<Address> findByUserIdOrderByIsDefaultDescIdDesc(Long userId);

	Optional<Address> findByIdAndUserId(Long id, Long userId);
}
