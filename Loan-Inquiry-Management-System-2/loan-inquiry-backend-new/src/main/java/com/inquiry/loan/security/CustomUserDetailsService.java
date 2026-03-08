package com.inquiry.loan.security;

import com.inquiry.loan.entity.User;
import com.inquiry.loan.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import java.util.stream.Collectors;

/**
 * CUSTOM USER DETAILS SERVICE
 * ----------------------------
 * Spring Security doesn't know about our database by default.
 * This class bridges the gap: when Spring Security needs to load a user
 * (during login or token validation), it calls loadUserByUsername().
 *
 * We fetch the user from MySQL, convert their roles to Spring Security's
 * GrantedAuthority format, and return a UserDetails object.
 */
@Service
@AllArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

        private final UserRepository userRepository;

        /**
         * Called by Spring Security to load a user.
         * 
         * @param username the username OR email of the user
         * @return UserDetails object Spring Security uses for authentication
         */
        @Override
        public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
                System.out.println("DEBUG: CustomUserDetailsService.loadUserByUsername - Logging in: " + username);
                // Try to find user by username first, then by email
                User user = userRepository.findByUsername(username)
                                .orElseGet(() -> {
                                        System.out.println("DEBUG: Not found by username, trying email: " + username);
                                        return userRepository.findByEmail(username)
                                                        .orElseThrow(() -> {
                                                                System.out.println("DEBUG: User not found at all: "
                                                                                + username);
                                                                return new UsernameNotFoundException(
                                                                                "User not found with username or email: "
                                                                                                + username);
                                                        });
                                });
                System.out.println(
                                "DEBUG: Found user: " + user.getUsername() + " with active status: " + user.isActive());

                // Convert our Role entities to Spring Security's SimpleGrantedAuthority format
                // e.g., Role("ROLE_ADMIN") → SimpleGrantedAuthority("ROLE_ADMIN")
                var authorities = user.getRoles()
                                .stream()
                                .map(role -> new SimpleGrantedAuthority(role.getName()))
                                .collect(Collectors.toList());

                // Return a Spring Security UserDetails object
                return new org.springframework.security.core.userdetails.User(
                                user.getUsername(),
                                user.getPassword(),
                                user.isActive(), // is account enabled?
                                true, // is account non-expired?
                                true, // are credentials non-expired?
                                true, // is account non-locked?
                                authorities);
        }
}
