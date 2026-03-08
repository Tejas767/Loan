package com.inquiry.loan.dto;

import lombok.*;
import java.util.List;

/**
 * JWT AUTH RESPONSE DTO
 * ----------------------
 * This is what we send back to the frontend after a successful login.
 * The frontend stores the accessToken and sends it in every future request.
 */
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class JwtAuthResponseDto {

    // The JWT token - frontend puts this in the Authorization header for every request
    private String accessToken;

    // Token type is always "Bearer" (industry standard)
    @Builder.Default
    private String tokenType = "Bearer";

    // User's basic info so the frontend can display their name, avatar, etc.
    private Long userId;
    private String fullName;
    private String username;
    private String email;
    private List<String> roles;  // e.g. ["ROLE_CUSTOMER"] or ["ROLE_ADMIN"]
}
