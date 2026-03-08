package com.inquiry.loan.repository;

import com.inquiry.loan.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * USER REPOSITORY
 * ---------------
 * Spring Data JPA gives us all CRUD methods for free.
 * We only need to declare custom query methods that are not provided by default.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Find a user by their username (used during login)
    Optional<User> findByUsername(String username);

    // Find a user by their email (used for OTP reset, email checks)
    Optional<User> findByEmail(String email);

    // Check if a username already exists (used during registration validation)
    boolean existsByUsername(String username);

    // Check if an email already exists (used during registration validation)
    boolean existsByEmail(String email);
}
