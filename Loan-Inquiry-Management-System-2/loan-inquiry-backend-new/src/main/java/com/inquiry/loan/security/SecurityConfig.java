package com.inquiry.loan.security;

import lombok.AllArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * SPRING SECURITY CONFIGURATION
 * --------------------------------
 * This is the central security configuration class.
 * It defines:
 * - Which routes are public (no login needed)
 * - Which routes need authentication
 * - Which routes are Admin-only
 * - CORS settings (allows our Next.js frontend to talk to this backend)
 * - JWT filter setup
 * - Password encoding strategy (BCrypt)
 * - No sessions (we use JWT, so we're stateless)
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity // Enables @PreAuthorize annotations on individual methods
@AllArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final CustomUserDetailsService userDetailsService;

    /**
     * THE MAIN SECURITY RULE SET
     * Defines which URLs are protected and how authentication works.
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // Disable CSRF - not needed for REST APIs with JWT (CSRF is only for browser
                // sessions)
                .csrf(csrf -> csrf.disable())

                // Allow cross-origin requests from our Next.js frontend
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                // Define route-level access rules
                .authorizeHttpRequests(auth -> auth

                        // ---- Public routes (anyone can access) ----
                        .requestMatchers("/api/auth/**").permitAll() // Login, Register, OTP
                        .requestMatchers("/swagger-ui/**").permitAll() // API docs
                        .requestMatchers("/v3/api-docs/**").permitAll() // API docs
                        .requestMatchers("/actuator/health").permitAll() // Health check
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll() // CORS preflight

                        // ---- Customer routes (must be logged in) ----
                        .requestMatchers("/api/inquiries/my/**").hasRole("CUSTOMER")
                        .requestMatchers(HttpMethod.POST, "/api/inquiries/**").hasRole("CUSTOMER")

                        // ---- Admin-only routes ----
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/api/inquiries/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/inquiries/**").hasRole("ADMIN")

                        // ---- All other routes: just need to be logged in ----
                        .anyRequest().authenticated())

                // Use stateless sessions - no server-side session storage
                // Each request must carry a valid JWT token
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // Add our JWT filter BEFORE Spring's built-in username/password filter
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * CORS CONFIGURATION
     * Allow the Next.js frontend (running on localhost:3000) to call our API.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        // Allow requests from our frontend
        config.setAllowedOrigins(List.of("http://localhost:3000", "http://localhost:3001"));

        // Allow standard HTTP methods
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

        // Allow all standard headers (including Authorization for JWT)
        config.setAllowedHeaders(List.of("*"));

        // Allow cookies in cross-origin requests
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config); // Apply to all routes
        return source;
    }

    /**
     * PASSWORD ENCODER
     * BCrypt is the industry standard for hashing passwords.
     * It's intentionally slow to make brute-force attacks impractical.
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * AUTHENTICATION MANAGER
     * Spring uses this internally during the login process.
     */
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}
