package com.inquiry.loan.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

/**
 * STATUS UPDATE REQUEST DTO
 * -------------------------
 * Sent by the Admin when they approve or reject a loan application.
 * Contains the new status and an optional reason/note.
 */
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class StatusUpdateDto {

    // The new status (must be "APPROVED", "REJECTED", or "UNDER_REVIEW")
    @NotBlank(message = "Status is required")
    private String status;

    // Note for the customer (required when rejecting)
    private String rejectionReason;

    // Internal note only visible to admins
    private String adminNote;
}
