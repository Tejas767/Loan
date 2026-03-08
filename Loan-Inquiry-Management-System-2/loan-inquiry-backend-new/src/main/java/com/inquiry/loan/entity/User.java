package com.inquiry.loan.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * USER ENTITY
 * -----------
 * Represents a registered user in the system.
 * A user can be either a CUSTOMER or an ADMIN (controlled by the Role field).
 *
 * CDD Note: This entity is the foundation of our authentication & authorization layer.
 */
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "users", uniqueConstraints = {
        @UniqueConstraint(columnNames = "email"),
        @UniqueConstraint(columnNames = "username")
})
public class User {

    // Primary Key - auto-incremented by MySQL
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Full name of the user
    @Column(nullable = false)
    private String fullName;

    // Username used to log in
    @Column(nullable = false, unique = true)
    private String username;

    // Email address (also unique - no duplicate accounts)
    @Column(nullable = false, unique = true)
    private String email;

    // Phone number for contact
    private String phone;

    // Hashed password (we NEVER store plain text passwords)
    @Column(nullable = false)
    private String password;

    // Path to profile picture stored on server
    private String profilePicturePath;

    // Is the account verified via email OTP?
    @Column(nullable = false)
    @Builder.Default
    private boolean emailVerified = false;

    // Is the account active? Admin can deactivate accounts.
    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    // OTP for email verification / password reset
    private String otp;

    // When the OTP expires
    private LocalDateTime otpExpiryTime;

    // Many users can have many roles (e.g., ROLE_CUSTOMER, ROLE_ADMIN)
    // Using EAGER fetch so Spring Security can load roles immediately
    @ManyToMany(fetch = FetchType.EAGER, cascade = CascadeType.ALL)
    @JoinTable(
            name = "user_roles",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    @Builder.Default
    private List<Role> roles = new ArrayList<>();

    // One user can have many loan inquiries
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<LoanInquiry> loanInquiries = new ArrayList<>();

    // Automatically set when the record is first created
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Automatically updated every time the record is saved
    private LocalDateTime updatedAt;

    // These two methods run automatically before database insert/update
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
