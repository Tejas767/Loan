package com.inquiry.loan.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * ROLE ENTITY
 * -----------
 * Represents a security role in the system.
 * Used by Spring Security to decide what a user is allowed to do.
 *
 * Example roles:
 *   - ROLE_CUSTOMER → can apply for loans, view own applications
 *   - ROLE_ADMIN    → can manage all applications, view dashboard
 */
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "roles")
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Role name - e.g. "ROLE_CUSTOMER" or "ROLE_ADMIN"
    @Column(nullable = false, unique = true)
    private String name;
}
