package com.inquiry.loan.repository;

import com.inquiry.loan.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * ROLE REPOSITORY
 * ---------------
 * Used to look up roles when creating a new user.
 * Roles (ROLE_CUSTOMER, ROLE_ADMIN) are pre-seeded in the DB.
 */
@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {

    // Find a role by name (e.g., "ROLE_CUSTOMER")
    Optional<Role> findByName(String name);
}
