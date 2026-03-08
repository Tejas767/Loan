package com.inquiry.loan.service.impl;

import com.inquiry.loan.service.EmailService;
import lombok.AllArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

/**
 * EMAIL SERVICE IMPLEMENTATION
 * ----------------------------
 * Sends beautiful HTML emails using Spring's JavaMailSender.
 *
 * Key Design Decision: All email methods are marked @Async.
 * This means email sending happens in a background thread,
 * so the user doesn't wait for the email to send before getting a response.
 *
 * Configuration comes from application.properties (SMTP server settings).
 */
@Service
@AllArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    /**
     * Sends a 6-digit OTP email for new account verification.
     */
    @Async
    @Override
    public void sendOtpEmail(String toEmail, String userName, String otp) {
        String subject = "Navkar Finance - Verify Your Email Address";

        String htmlBody = """
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
                    <div style="background: linear-gradient(135deg, #4F46E5 0%%, #7C3AED 100%%); padding: 40px; text-align: center; border-radius: 12px 12px 0 0;">
                        <h1 style="color: white; margin: 0; font-size: 28px;">Navkar Finance</h1>
                        <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0;">Loan Management System</p>
                    </div>
                    <div style="padding: 40px; background: #f8f9fa; border-radius: 0 0 12px 12px;">
                        <h2 style="color: #1a202c;">Hello, %s! 👋</h2>
                        <p style="color: #4a5568; line-height: 1.6;">
                            Welcome to Navkar Finance! Please use the OTP below to verify your email address.
                            This code is valid for <strong>10 minutes</strong>.
                        </p>
                        <div style="background: white; border: 2px solid #4F46E5; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
                            <p style="color: #718096; font-size: 14px; margin: 0 0 8px;">Your Verification Code</p>
                            <h1 style="color: #4F46E5; font-size: 48px; letter-spacing: 12px; margin: 0; font-weight: 700;">%s</h1>
                        </div>
                        <p style="color: #718096; font-size: 13px;">
                            If you didn't create an account, you can safely ignore this email.
                        </p>
                        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;">
                        <p style="color: #a0aec0; font-size: 12px; text-align: center;">
                            © 2025 Navkar Finance. All rights reserved.
                        </p>
                    </div>
                </div>
                """
                .formatted(userName, otp);

        sendHtmlEmail(toEmail, subject, htmlBody);
    }

    /**
     * Sends a warm welcome email after successful email verification.
     */
    @Async
    @Override
    public void sendWelcomeEmail(String toEmail, String userName) {
        String subject = "Welcome to Navkar Finance! 🎉";

        String htmlBody = """
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #4F46E5 0%%, #7C3AED 100%%); padding: 40px; text-align: center; border-radius: 12px 12px 0 0;">
                        <h1 style="color: white; margin: 0; font-size: 28px;">You're all set! 🎉</h1>
                    </div>
                    <div style="padding: 40px; background: #f8f9fa; border-radius: 0 0 12px 12px;">
                        <h2 style="color: #1a202c;">Welcome aboard, %s!</h2>
                        <p style="color: #4a5568; line-height: 1.6;">
                            Your email has been verified successfully. You are now a member of Navkar Finance.
                            Here's what you can do next:
                        </p>
                        <ul style="color: #4a5568; line-height: 2;">
                            <li>📋 Apply for Home, Personal, Business, or Education Loans</li>
                            <li>💰 Use our EMI Calculator to plan your finances</li>
                            <li>📊 Track your application status in real-time</li>
                        </ul>
                        <div style="text-align: center; margin-top: 24px;">
                            <a href="http://localhost:3000/dashboard" style="background: #4F46E5; color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: bold; display: inline-block;">
                                Go to Dashboard →
                            </a>
                        </div>
                    </div>
                </div>
                """
                .formatted(userName);

        sendHtmlEmail(toEmail, subject, htmlBody);
    }

    /**
     * Notifies a customer when their loan application status changes.
     */
    @Async
    @Override
    public void sendStatusUpdateEmail(String toEmail, String userName, String loanType, String newStatus,
            String reason) {
        boolean isApproved = "APPROVED".equals(newStatus);

        String subject = isApproved
                ? "🎉 Congratulations! Your Loan Application is Approved - Navkar Finance"
                : "Update on Your Loan Application - Navkar Finance";

        String statusColor = isApproved ? "#10B981" : "#EF4444";
        String statusText = isApproved ? "APPROVED ✅" : "REJECTED ❌";
        String message = isApproved
                ? "Great news! Your loan application has been <strong>approved</strong>. Our team will contact you within 24 hours to proceed with the next steps."
                : "After careful review, your loan application could not be approved at this time. <br><br><strong>Reason: </strong>"
                        + (reason != null ? reason : "Not specified");

        String htmlBody = """
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #4F46E5 0%%, #7C3AED 100%%); padding: 40px; text-align: center; border-radius: 12px 12px 0 0;">
                        <h1 style="color: white; margin: 0; font-size: 28px;">Application Update</h1>
                    </div>
                    <div style="padding: 40px; background: #f8f9fa; border-radius: 0 0 12px 12px;">
                        <h2 style="color: #1a202c;">Hello, %s!</h2>
                        <p style="color: #4a5568;">Your <strong>%s</strong> application status has been updated:</p>
                        <div style="background: white; border-left: 4px solid %s; padding: 16px; border-radius: 8px; margin: 16px 0;">
                            <strong style="color: %s; font-size: 18px;">%s</strong>
                        </div>
                        <p style="color: #4a5568; line-height: 1.6;">%s</p>
                        <div style="text-align: center; margin-top: 24px;">
                            <a href="http://localhost:3000/dashboard/my-applications" style="background: #4F46E5; color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: bold; display: inline-block;">
                                View My Applications →
                            </a>
                        </div>
                    </div>
                </div>
                """
                .formatted(userName, loanType.replace("_", " "), statusColor, statusColor, statusText, message);

        sendHtmlEmail(toEmail, subject, htmlBody);
    }

    /**
     * Sends a password reset OTP email.
     */
    @Async
    @Override
    public void sendPasswordResetEmail(String toEmail, String userName, String otp) {
        String subject = "Navkar Finance - Password Reset Request";

        String htmlBody = """
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #4F46E5 0%%, #7C3AED 100%%); padding: 40px; text-align: center; border-radius: 12px 12px 0 0;">
                        <h1 style="color: white; margin: 0;">Password Reset 🔐</h1>
                    </div>
                    <div style="padding: 40px; background: #f8f9fa; border-radius: 0 0 12px 12px;">
                        <h2 style="color: #1a202c;">Hello, %s!</h2>
                        <p style="color: #4a5568;">We received a request to reset your password. Use this OTP (valid for 10 minutes):</p>
                        <div style="background: white; border: 2px solid #4F46E5; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
                            <h1 style="color: #4F46E5; font-size: 48px; letter-spacing: 12px; margin: 0;">%s</h1>
                        </div>
                        <p style="color: #718096; font-size: 13px;">
                            If you did not request a password reset, please ignore this email. Your password will not change.
                        </p>
                    </div>
                </div>
                """
                .formatted(userName, otp);

        sendHtmlEmail(toEmail, subject, htmlBody);
    }

    /**
     * Private helper to send the actual HTML email via SMTP.
     */
    private void sendHtmlEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom("noreply@navkarfinance.com");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true); // 'true' means it's HTML

            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Failed to send email to " + to + ": " + e.getMessage());
        }
    }
}
