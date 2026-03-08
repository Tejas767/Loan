package com.inquiry.loan.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * LOAN INQUIRY ENTITY (Enhanced)
 * --------------------------------
 * Represents a full loan application submitted by a customer.
 * This is the core data model of the entire system.
 *
 * Changes from the original:
 *  - Added LoanType (Home, Personal, Business, etc.)
 *  - Added LoanStatus (PENDING, UNDER_REVIEW, APPROVED, REJECTED)
 *  - Added requestedAmount and requestedTenureMonths (what customer wants)
 *  - Added adminNote (private note from admin, not visible to customer)
 *  - Added rejectionReason (shown to customer when rejected)
 *  - Added document paths for uploaded KYC files
 *  - Added createdAt / updatedAt timestamps
 *  - Linked to the User entity (who submitted this loan)
 */
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "loan_inquiries")
public class LoanInquiry {

    // ---- Primary Key ----
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ---- Which User submitted this application ----
    // Many inquiries can belong to one user
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // ---- Type and Status ----
    @Enumerated(EnumType.STRING)    // Store as "HOME_LOAN" not 0/1/2
    @Column(nullable = false)
    private LoanType loanType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private LoanStatus status = LoanStatus.PENDING; // Always starts as PENDING

    // ---- Personal Information ----
    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String mobileNumber;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String address;

    // ---- Professional Information ----
    @Column(nullable = false)
    private String workType;         // Salaried / Self-Employed / Business

    private String organizationName;

    @Column(nullable = false)
    private Double annualIncome;

    // ---- Financial Information ----
    @Column(nullable = false)
    private Double requestedAmount;  // How much loan the customer wants

    @Column(nullable = false)
    private Integer requestedTenureMonths;  // Over how many months

    private Boolean pastLoan;    // Has the customer taken a loan before?

    @Column(nullable = false)
    private String panCard;     // PAN number for KYC

    // ---- Document Upload Paths (stored on server) ----
    private String panCardDocumentPath;    // Path to uploaded PAN card image
    private String aadhaarDocumentPath;    // Path to uploaded Aadhaar card
    private String salarySlipDocumentPath; // Path to salary slip / income proof

    // ---- Admin Fields ----
    @Column(columnDefinition = "TEXT")
    private String adminNote;         // Internal note, not shown to customer

    @Column(columnDefinition = "TEXT")
    private String rejectionReason;   // Reason shown to customer on rejection

    // Name of the admin who last reviewed this
    private String reviewedByAdmin;

    // ---- Timestamps ----
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
