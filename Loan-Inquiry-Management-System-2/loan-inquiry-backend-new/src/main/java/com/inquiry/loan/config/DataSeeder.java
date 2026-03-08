package com.inquiry.loan.config;

import com.inquiry.loan.entity.Role;
import com.inquiry.loan.entity.User;
import com.inquiry.loan.repository.RoleRepository;
import com.inquiry.loan.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * DATA SEEDER
 * -----------
 * This runs AUTOMATICALLY when the Spring Boot application starts.
 *
 * It does 2 things:
 * 1. Creates the ROLE_CUSTOMER and ROLE_ADMIN roles in the database
 * (only if they don't exist yet)
 * 2. Creates a default admin account for testing
 * (username: admin, password: Admin@123)
 *
 * Why? Because our app needs these roles to exist before anyone can register.
 * Without this seeder, the first registration would fail because
 * AuthServiceImpl tries to load "ROLE_CUSTOMER" from the DB.
 */
@Component
@AllArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {

        // Create roles if they don't exist yet
        createRoleIfNotFound("ROLE_CUSTOMER");
        createRoleIfNotFound("ROLE_ADMIN");

        // Create the default admin account if it doesn't exist
        if (!userRepository.existsByUsername("admin")) {
            Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElseThrow();

            User adminUser = User.builder()
                    .fullName("Navkar Admin")
                    .username("admin")
                    .email("admin@navkarfinance.com")
                    .password(passwordEncoder.encode("Admin@123")) // Default password - CHANGE IN PRODUCTION!
                    .roles(List.of(adminRole))
                    .emailVerified(true)
                    .active(true)
                    .build();

            userRepository.save(adminUser);
            System.out.println("✅ Default admin account created!");
            System.out.println("   Username: admin");
            System.out.println("   Password: Admin@123");
            System.out.println("   ⚠️  CHANGE THIS PASSWORD before deploying to production!");
        }

        System.out.println("✅ Database seeding complete. Application is ready.");
    }

    /**
     * Creates a role in the database only if it doesn't already exist.
     * This prevents duplicate role errors on every restart.
     */
    private void createRoleIfNotFound(String roleName) {
        if (roleRepository.findByName(roleName).isEmpty()) {
            roleRepository.save(Role.builder().name(roleName).build());
            System.out.println("✅ Created role: " + roleName);
        }
    }
}
