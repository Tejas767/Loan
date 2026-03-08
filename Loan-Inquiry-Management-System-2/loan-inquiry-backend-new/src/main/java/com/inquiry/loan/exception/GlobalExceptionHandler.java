package com.inquiry.loan.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.WebRequest;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * GLOBAL EXCEPTION HANDLER
 * -------------------------
 * Catches ALL exceptions thrown anywhere in the application
 * and converts them into clean, structured JSON responses.
 *
 * Without this, Spring would return confusing 500 errors to the frontend.
 * With this, every error returns a helpful { message, timestamp, path } JSON.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

	/**
	 * Handles our custom "not found" exceptions.
	 * Example: User not found, Loan inquiry not found.
	 * Returns HTTP 404 Not Found.
	 */
	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<ErrorDetails> handleResourceNotFoundException(
			ResourceNotFoundException ex, WebRequest request) {

		ErrorDetails error = new ErrorDetails(
				LocalDateTime.now(),
				ex.getMessage(),
				request.getDescription(false));
		return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
	}

	/**
	 * Handles validation errors from @Valid annotations on DTOs.
	 * Returns a map of field → error message.
	 * Example: { "email": "must be a valid email", "panCard": "Invalid PAN format"
	 * }
	 * Returns HTTP 400 Bad Request.
	 */
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, String>> handleValidationExceptions(
			MethodArgumentNotValidException ex) {

		Map<String, String> errors = new HashMap<>();
		ex.getBindingResult().getAllErrors().forEach(error -> {
			String fieldName = ((FieldError) error).getField();
			String errorMessage = error.getDefaultMessage();
			errors.put(fieldName, errorMessage);
		});
		return new ResponseEntity<>(errors, HttpStatus.BAD_REQUEST);
	}

	/**
	 * Handles business logic violations (e.g., username already taken).
	 * Returns HTTP 400 Bad Request.
	 */
	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<ErrorDetails> handleIllegalArgumentException(
			IllegalArgumentException ex, WebRequest request) {

		ErrorDetails error = new ErrorDetails(
				LocalDateTime.now(),
				ex.getMessage(),
				request.getDescription(false));
		return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
	}

	/**
	 * Handles authorization failures (e.g., customer trying to view another's
	 * loan).
	 * Returns HTTP 403 Forbidden.
	 */
	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<ErrorDetails> handleAccessDeniedException(
			AccessDeniedException ex, WebRequest request) {

		ErrorDetails error = new ErrorDetails(
				LocalDateTime.now(),
				"Access Denied: " + ex.getMessage(),
				request.getDescription(false));
		return new ResponseEntity<>(error, HttpStatus.FORBIDDEN);
	}

	/**
	 * Catch-all for any unexpected exception.
	 * Prevents internal errors from leaking to the client.
	 * Returns HTTP 500 Internal Server Error.
	 */
	@ExceptionHandler(Exception.class)
	public ResponseEntity<ErrorDetails> handleGlobalException(
			Exception ex, WebRequest request) {

		ErrorDetails error = new ErrorDetails(
				LocalDateTime.now(),
				"An unexpected error occurred. Please try again later.",
				request.getDescription(false));
		return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
	}
}
