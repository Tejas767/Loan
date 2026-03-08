package com.inquiry.loan.controller;

import com.inquiry.loan.dto.*;
import com.inquiry.loan.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * AUTHENTICATION CONTROLLER
 * --------------------------
 * Handles all public authentication endpoints:
 * POST /api/auth/register → Create new account + send OTP
 * POST /api/auth/login → Login + get JWT token
 * POST /api/auth/verify-otp → Verify email with OTP
 * POST /api/auth/forgot-password → Request password reset OTP
 * POST /api/auth/reset-password → Set new password
 *
 * All endpoints are PUBLIC (no JWT token required).
 * Defined in SecurityConfig as: .requestMatchers("/api/auth/**").permitAll()
 */
@RestController
@RequestMapping("/api/auth")
@AllArgsConstructor
@Tag(name = "Authentication", description = "Public endpoints for login, register, and password management")
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "Register a new customer account")
    @PostMapping("/register")
    public ResponseEntity<String> register(@Valid @RequestBody RegisterRequestDto request) {
        String message = authService.register(request);
        return ResponseEntity.ok(message);
    }

    @Operation(summary = "Login and receive a JWT access token")
    @PostMapping("/login")
    public ResponseEntity<JwtAuthResponseDto> login(@Valid @RequestBody LoginRequestDto request) {
        JwtAuthResponseDto response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "Verify email address using the OTP code")
    @PostMapping("/verify-otp")
    public ResponseEntity<String> verifyOtp(
            @RequestParam String email,
            @RequestParam String otp) {
        String message = authService.verifyOtp(email, otp);
        return ResponseEntity.ok(message);
    }

    @Operation(summary = "Request a password reset OTP via email")
    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(@RequestParam String email) {
        String message = authService.forgotPassword(email);
        return ResponseEntity.ok(message);
    }

    @Operation(summary = "Reset password using the OTP received via email")
    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(
            @RequestParam String email,
            @RequestParam String otp,
            @RequestParam String newPassword) {
        String message = authService.resetPassword(email, otp, newPassword);
        return ResponseEntity.ok(message);
    }
}
