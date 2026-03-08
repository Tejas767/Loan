package com.inquiry.loan.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

/**
 * JWT TOKEN PROVIDER
 * ------------------
 * This class handles everything related to JWT tokens:
 * 1. generateToken() → Creates a new token after successful login
 * 2. getUsername() → Reads the username from inside a token
 * 3. validateToken() → Checks if a token is valid and not expired
 *
 * Think of a JWT token like a digital ID card:
 * - It's issued after login (generateToken)
 * - The user carries it in every request
 * - We verify it before allowing access (validateToken)
 */
@Component
public class JwtTokenProvider {

    // These values come from application.properties
    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.jwt.expiration-ms}")
    private long jwtExpirationMs;

    /**
     * Generates a JWT token for the authenticated user.
     * Called after successful login.
     */
    public String generateToken(Authentication authentication) {
        String username = authentication.getName();
        Date currentDate = new Date();
        Date expiryDate = new Date(currentDate.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .subject(username) // Pack username into token
                .issuedAt(currentDate) // When was it created?
                .expiration(expiryDate) // When does it expire?
                .signWith(getSigningKey()) // Sign with our secret key
                .compact();
    }

    /**
     * Extracts the username from a JWT token.
     * Called on every request to identify who is making the request.
     */
    public String getUsernameFromToken(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }

    /**
     * Validates a JWT token.
     * Returns true if the token is valid and not expired.
     * Returns false (or throws exception) if it's tampered or expired.
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (MalformedJwtException ex) {
            System.out.println("Invalid JWT token: " + ex.getMessage());
        } catch (ExpiredJwtException ex) {
            System.out.println("JWT token is expired: " + ex.getMessage());
        } catch (UnsupportedJwtException ex) {
            System.out.println("JWT token is unsupported: " + ex.getMessage());
        } catch (IllegalArgumentException ex) {
            System.out.println("JWT claims string is empty: " + ex.getMessage());
        }
        return false;
    }

    /**
     * Converts the base64-encoded secret string from application.properties
     * into a cryptographic key that can sign/verify tokens.
     */
    private SecretKey getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
