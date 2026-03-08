package com.inquiry.loan.controller;

import com.inquiry.loan.dto.*;
import com.inquiry.loan.service.LoanInquiryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.data.domain.Page;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.util.List;

/**
 * LOAN INQUIRY CONTROLLER (Customer-facing)
 * -----------------------------------------
 * Handles customer actions related to loan applications.
 *
 * Routes:
 * POST /api/inquiries → Submit a new loan inquiry
 * GET /api/inquiries/my → View my own applications
 * GET /api/inquiries/{id} → View a single application
 * POST /api/inquiries/{id}/upload → Upload a document (PAN, Aadhaar, etc.)
 * GET /api/inquiries/{id}/pdf → Download application as PDF
 *
 * @AuthenticationPrincipal automatically gives us the currently logged-in user
 *                          so we don't need to parse the JWT manually in every
 *                          method.
 */
@RestController
@RequestMapping("/api/inquiries")
@AllArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Loan Inquiries", description = "Customer endpoints for managing loan applications")
public class LoanInquiryController {

	private final LoanInquiryService loanInquiryService;

	@Operation(summary = "Submit a new loan inquiry")
	@PostMapping
	public ResponseEntity<LoanInquiryDto> createInquiry(
			@Valid @RequestBody LoanInquiryDto dto,
			@AuthenticationPrincipal UserDetails currentUser) {

		LoanInquiryDto created = loanInquiryService.createInquiry(dto, currentUser.getUsername());
		return new ResponseEntity<>(created, HttpStatus.CREATED);
	}

	@Operation(summary = "Get all my loan applications")
	@GetMapping("/my")
	public ResponseEntity<List<LoanInquiryDto>> getMyInquiries(
			@AuthenticationPrincipal UserDetails currentUser) {

		List<LoanInquiryDto> inquiries = loanInquiryService.getMyInquiries(currentUser.getUsername());
		return ResponseEntity.ok(inquiries);
	}

	@Operation(summary = "Get a single loan application by ID")
	@GetMapping("/{id}")
	public ResponseEntity<LoanInquiryDto> getInquiry(
			@PathVariable Long id,
			@AuthenticationPrincipal UserDetails currentUser) {

		LoanInquiryDto inquiry = loanInquiryService.getInquiryById(id, currentUser.getUsername());
		return ResponseEntity.ok(inquiry);
	}

	@Operation(summary = "Upload a document (pan_card, aadhaar, salary_slip)")
	@PostMapping("/{id}/upload")
	public ResponseEntity<LoanInquiryDto> uploadDocument(
			@PathVariable Long id,
			@RequestParam("documentType") String documentType,
			@RequestParam("file") MultipartFile file,
			@AuthenticationPrincipal UserDetails currentUser) {

		LoanInquiryDto updated = loanInquiryService.uploadDocument(id, documentType, file, currentUser.getUsername());
		return ResponseEntity.ok(updated);
	}

	@Operation(summary = "Download application as a PDF summary")
	@GetMapping("/{id}/pdf")
	public ResponseEntity<InputStreamResource> downloadPdf(
			@PathVariable Long id,
			@AuthenticationPrincipal UserDetails currentUser) {

		// Validate user can see this inquiry
		loanInquiryService.getInquiryById(id, currentUser.getUsername());

		ByteArrayInputStream pdfStream = loanInquiryService.generateLoanPdf(id);

		HttpHeaders headers = new HttpHeaders();
		headers.add("Content-Disposition", "attachment; filename=loan-application-" + id + ".pdf");

		return ResponseEntity.ok()
				.headers(headers)
				.contentType(MediaType.APPLICATION_PDF)
				.body(new InputStreamResource(pdfStream));
	}
}
