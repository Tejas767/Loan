package com.inquiry.loan.dto;

import com.inquiry.loan.entity.LoanStatus;
import com.inquiry.loan.entity.LoanType;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * LOAN INQUIRY DTO (Data Transfer Object)
 * ----------------------------------------
 * This class is what the frontend sends to us and what we send back.
 * We never expose the raw Entity directly - DTOs give us control over
 * what data goes in and out of the API.
 *
 * Validation annotations ensure the frontend cannot send invalid data.
 */
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class LoanInquiryDto {

    // ID (used when returning data; not required when creating)
    private Long id;

    // Which user submitted this (return only, not required on create)
    private Long userId;
    private String userName;

    // ---- Required on creation ----

    @NotNull(message = "Loan type is required")
    private LoanType loanType;

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Please provide a valid email address")
    private String email;

    @NotBlank(message = "Mobile number is required")
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Please enter a valid 10-digit Indian mobile number")
    private String mobileNumber;

    @NotBlank(message = "Address is required")
    private String address;

    @NotBlank(message = "Work type is required (Salaried / Self-Employed / Business)")
    private String workType;

    private String organizationName;

    @NotNull(message = "Annual income is required")
    @Positive(message = "Annual income must be a positive number")
    private Double annualIncome;

    @NotNull(message = "Requested loan amount is required")
    @Positive(message = "Loan amount must be a positive number")
    private Double requestedAmount;

    @NotNull(message = "Requested tenure is required")
    @Min(value = 6, message = "Minimum tenure is 6 months")
    @Max(value = 360, message = "Maximum tenure is 360 months (30 years)")
    private Integer requestedTenureMonths;

    private Boolean pastLoan;

    @NotBlank(message = "PAN card number is required")
    @Pattern(regexp = "[A-Z]{5}[0-9]{4}[A-Z]{1}", message = "Invalid PAN card format (e.g. ABCDE1234F)")
    private String panCard;

    // ---- Read-only fields (returned by API, not accepted from frontend) ----

    private LoanStatus status;  // Always starts as PENDING, admin changes it
    private String adminNote;
    private String rejectionReason;
    private String reviewedByAdmin;

    // Document URLs (returned so frontend can show download links)
    private String panCardDocumentUrl;
    private String aadhaarDocumentUrl;
    private String salarySlipDocumentUrl;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
