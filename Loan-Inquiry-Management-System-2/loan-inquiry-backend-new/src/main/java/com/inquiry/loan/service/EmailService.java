package com.inquiry.loan.service;

/**
 * EMAIL SERVICE
 * -------------
 * Handles all email communication with users.
 * Uses Spring Boot's JavaMailSender, which works with any SMTP server (Gmail,
 * etc.)
 */
public interface EmailService {

    // Send OTP code for email verification after registration
    void sendOtpEmail(String toEmail, String userName, String otp);

    // Send a warm welcome email after OTP verification
    void sendWelcomeEmail(String toEmail, String userName);

    // Notify customer when their loan status changes (Approved/Rejected)
    void sendStatusUpdateEmail(String toEmail, String userName, String loanType, String newStatus, String reason);

    // Send OTP for password reset (forgot password flow)
    void sendPasswordResetEmail(String toEmail, String userName, String otp);
}
