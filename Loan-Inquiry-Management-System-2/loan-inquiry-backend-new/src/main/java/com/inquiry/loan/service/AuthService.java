package com.inquiry.loan.service;

import com.inquiry.loan.dto.JwtAuthResponseDto;
import com.inquiry.loan.dto.LoginRequestDto;
import com.inquiry.loan.dto.RegisterRequestDto;

/**
 * AUTH SERVICE INTERFACE
 * ----------------------
 * Defines what authentication operations are available.
 * The actual implementation is in AuthServiceImpl.
 */
public interface AuthService {
    JwtAuthResponseDto login(LoginRequestDto loginRequest);

    String register(RegisterRequestDto registerRequest);

    String verifyOtp(String email, String otp);

    String forgotPassword(String email);

    String resetPassword(String email, String otp, String newPassword);
}
