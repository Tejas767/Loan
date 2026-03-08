package com.inquiry.loan.service.impl;

import com.inquiry.loan.dto.JwtAuthResponseDto;
import com.inquiry.loan.dto.LoginRequestDto;
import com.inquiry.loan.dto.RegisterRequestDto;
import com.inquiry.loan.entity.Role;
import com.inquiry.loan.entity.User;
import com.inquiry.loan.exception.ResourceNotFoundException;
import com.inquiry.loan.repository.RoleRepository;
import com.inquiry.loan.repository.UserRepository;
import com.inquiry.loan.security.JwtTokenProvider;
import com.inquiry.loan.service.AuthService;
import com.inquiry.loan.service.EmailService;
import lombok.AllArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

/**
 * AUTH SERVICE IMPLEMENTATION
 * ----------------------------
 * Handles all authentication business logic:
 * - Register: Create a new user account, send OTP verification email
 * - Login: Verify credentials, generate JWT token
 * - OTP Verify: Confirm email ownership
 * - Forgot/Reset Password: Secure password reset via email OTP
 */
@Service
@AllArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final EmailService emailService;

    @Override
    public JwtAuthResponseDto login(LoginRequestDto loginRequest) {
        System.out.println("DEBUG: AuthServiceImpl.login - Starting login for: " + loginRequest.getUsernameOrEmail());
        // AuthenticationManager handles the actual credential verification
        // It calls our CustomUserDetailsService to load the user from DB
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getUsernameOrEmail(),
                        loginRequest.getPassword()));

        System.out.println("DEBUG: Authentication successful for: " + loginRequest.getUsernameOrEmail());

        // Store the authentication in the current request's security context
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Generate a JWT token for this successful login
        String token = jwtTokenProvider.generateToken(authentication);

        System.out.println("DEBUG: Token generated, fetching user details from DB...");

        // Fetch the full user to include in the response
        User user = userRepository.findByUsername(loginRequest.getUsernameOrEmail())
                .orElseGet(() -> {
                    System.out.println("DEBUG: login - trying fallback to find user by email: "
                            + loginRequest.getUsernameOrEmail());
                    return userRepository.findByEmail(loginRequest.getUsernameOrEmail())
                            .orElseThrow(() -> {
                                System.out.println(
                                        "DEBUG: login - CRITICAL - No user found after successful authentication for: "
                                                + loginRequest.getUsernameOrEmail());
                                return new ResourceNotFoundException("User not found");
                            });
                });
        System.out.println("DEBUG: login - Found user for response: " + user.getUsername());

        // Extract role names as a simple list of strings
        List<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toList());

        // Build the response with token + user info
        return JwtAuthResponseDto.builder()
                .accessToken(token)
                .userId(user.getId())
                .fullName(user.getFullName())
                .username(user.getUsername())
                .email(user.getEmail())
                .roles(roles)
                .build();
    }

    @Override
    public String register(RegisterRequestDto registerRequest) {
        // Check if username or email already exists — prevent duplicate accounts
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new IllegalArgumentException("Username '" + registerRequest.getUsername() + "' is already taken.");
        }
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new IllegalArgumentException(
                    "An account with email '" + registerRequest.getEmail() + "' already exists.");
        }

        // Find the ROLE_CUSTOMER role from the database
        Role customerRole = roleRepository.findByName("ROLE_CUSTOMER")
                .orElseThrow(() -> new RuntimeException("Role 'ROLE_CUSTOMER' not found. Please run database seed."));

        // Generate a 6-digit OTP for email verification
        String otp = generateOtp();

        // Build and save the new user
        User user = User.builder()
                .fullName(registerRequest.getFullName())
                .username(registerRequest.getUsername())
                .email(registerRequest.getEmail())
                .phone(registerRequest.getPhone())
                .password(passwordEncoder.encode(registerRequest.getPassword())) // ALWAYS hash passwords
                .roles(List.of(customerRole))
                .emailVerified(false) // Email not verified yet
                .active(true)
                .otp(otp)
                .otpExpiryTime(LocalDateTime.now().plusMinutes(10)) // OTP valid for 10 minutes
                .build();

        userRepository.save(user);

        // Send welcome + OTP email asynchronously
        emailService.sendOtpEmail(user.getEmail(), user.getFullName(), otp);

        return "Registration successful! Please check your email (" + user.getEmail() + ") to verify your account.";
    }

    @Override
    public String verifyOtp(String email, String otp) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + email));

        // Check if OTP is expired
        if (LocalDateTime.now().isAfter(user.getOtpExpiryTime())) {
            throw new IllegalArgumentException("OTP has expired. Please request a new one.");
        }

        // Check if OTP matches
        if (!otp.equals(user.getOtp())) {
            throw new IllegalArgumentException("Invalid OTP. Please try again.");
        }

        // Mark email as verified and clear the OTP
        user.setEmailVerified(true);
        user.setOtp(null);
        user.setOtpExpiryTime(null);
        userRepository.save(user);

        // Send a welcome email after successful verification
        emailService.sendWelcomeEmail(user.getEmail(), user.getFullName());

        return "Email verified successfully! You can now log in.";
    }

    @Override
    public String forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + email));

        // Generate and save a new OTP for password reset
        String otp = generateOtp();
        user.setOtp(otp);
        user.setOtpExpiryTime(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        // Send password reset email
        emailService.sendPasswordResetEmail(user.getEmail(), user.getFullName(), otp);

        return "Password reset OTP sent to " + email + ". Valid for 10 minutes.";
    }

    @Override
    public String resetPassword(String email, String otp, String newPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + email));

        if (LocalDateTime.now().isAfter(user.getOtpExpiryTime())) {
            throw new IllegalArgumentException("OTP has expired. Please request a new reset link.");
        }

        if (!otp.equals(user.getOtp())) {
            throw new IllegalArgumentException("Invalid OTP.");
        }

        // Update the password (hashed) and clear the OTP
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setOtp(null);
        user.setOtpExpiryTime(null);
        userRepository.save(user);

        return "Password reset successfully! You can now log in with your new password.";
    }

    /**
     * Generates a random 6-digit OTP number.
     * Example output: "472819"
     */
    private String generateOtp() {
        Random random = new Random();
        int otp = 100000 + random.nextInt(900000); // Always 6 digits
        return String.valueOf(otp);
    }
}
