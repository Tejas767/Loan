package com.inquiry.loan.entity;

/**
 * LOAN STATUS ENUM
 * ----------------
 * Tracks the current state of a loan application as it moves through the workflow:
 *
 *   PENDING     → Freshly submitted, waiting for Admin review
 *   UNDER_REVIEW → Admin is actively looking at the application
 *   APPROVED    → Admin approved. Customer gets an email notification.
 *   REJECTED    → Admin rejected. Customer gets an email with reason.
 */
public enum LoanStatus {
    PENDING,
    UNDER_REVIEW,
    APPROVED,
    REJECTED
}
