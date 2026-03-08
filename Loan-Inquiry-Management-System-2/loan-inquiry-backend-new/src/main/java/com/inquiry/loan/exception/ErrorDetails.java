package com.inquiry.loan.exception;

import lombok.*;
import java.time.LocalDateTime;

/**
 * ERROR DETAILS
 * -------------
 * Standard error response format sent to the frontend.
 * Every error in the system returns this same structure.
 *
 * Example response:
 * {
 * "timestamp": "2025-03-01T10:00:00",
 * "message": "User not found with username: tejas",
 * "path": "/api/inquiries/5"
 * }
 */
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ErrorDetails {
    private LocalDateTime timestamp;
    private String message;
    private String path;
}
