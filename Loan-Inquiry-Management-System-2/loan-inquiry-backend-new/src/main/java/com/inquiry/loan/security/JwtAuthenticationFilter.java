package com.inquiry.loan.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.AllArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * JWT AUTHENTICATION FILTER
 * -------------------------
 * This runs ONCE before every HTTP request comes in.
 * It acts like a security checkpoint at the door:
 *
 * 1. Extract the JWT token from the "Authorization" header
 * 2. Validate the token using JwtTokenProvider
 * 3. Load the user from the database
 * 4. Tell Spring Security "this user is authenticated" for this request
 *
 * If no valid token is found, the request goes through unauthenticated,
 * and Spring Security will block it if the route requires authentication.
 */
@Component
@AllArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        // Step 1: Extract token from the "Authorization: Bearer <token>" header
        String token = getTokenFromRequest(request);

        // Step 2: Validate the token (is it real? is it expired?)
        if (StringUtils.hasText(token) && jwtTokenProvider.validateToken(token)) {

            // Step 3: Get username from inside the token
            String username = jwtTokenProvider.getUsernameFromToken(token);

            // Step 4: Load full user details from database
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            // Step 5: Create an authentication object and set it in Spring Security's
            // context
            // This is what tells Spring Security "yes, this user is logged in"
            UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                    userDetails,
                    null, // No credentials needed after token validation
                    userDetails.getAuthorities() // User's roles
            );

            authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authToken);
        }

        // Pass the request along to the next filter/controller
        filterChain.doFilter(request, response);
    }

    /**
     * Extracts the JWT token from the HTTP Authorization header.
     * The header looks like: "Authorization: Bearer eyJhbGciOiJIUzI1N..."
     * We strip the "Bearer " prefix and return just the token string.
     */
    private String getTokenFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");

        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7); // Remove "Bearer " (7 characters)
        }

        return null;
    }
}
