package com.inquiry.loan.entity;

/**
 * LOAN TYPE ENUM
 * --------------
 * Defines all the types of loans a customer can apply for.
 * Each type may have different interest rates and eligibility criteria.
 */
public enum LoanType {
    HOME_LOAN,       // For purchasing/constructing a house
    PERSONAL_LOAN,   // For personal expenses, travel, etc.
    BUSINESS_LOAN,   // For starting or growing a business
    EDUCATION_LOAN,  // For higher education
    CAR_LOAN,        // For purchasing a vehicle
    GOLD_LOAN        // Secured loan against gold
}
