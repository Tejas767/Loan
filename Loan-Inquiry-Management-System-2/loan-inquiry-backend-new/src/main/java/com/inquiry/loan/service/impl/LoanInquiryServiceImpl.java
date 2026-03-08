package com.inquiry.loan.service.impl;

import com.inquiry.loan.dto.DashboardStatsDto;
import com.inquiry.loan.dto.LoanInquiryDto;
import com.inquiry.loan.dto.StatusUpdateDto;
import com.inquiry.loan.entity.*;
import com.inquiry.loan.exception.ResourceNotFoundException;
import com.inquiry.loan.repository.LoanInquiryRepository;
import com.inquiry.loan.repository.UserRepository;
import com.inquiry.loan.service.EmailService;
import com.inquiry.loan.service.LoanInquiryService;
import lombok.AllArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * LOAN INQUIRY SERVICE IMPLEMENTATION
 * ------------------------------------
 * Contains all the business logic for loan applications:
 * - Creating applications (with user association)
 * - Viewing applications (customer sees own, admin sees all)
 * - Updating status (admin only) with email notifications
 * - Document uploads (PAN, Aadhaar, salary slip)
 * - Excel export for admin
 * - PDF generation for individual loan summaries
 * - Dashboard statistics
 */
@Service
public class LoanInquiryServiceImpl implements LoanInquiryService {

	private final LoanInquiryRepository loanInquiryRepository;
	private final UserRepository userRepository;
	private final EmailService emailService;

	// Where to store uploaded files - from application.properties
	@Value("${app.upload.dir:uploads}")
	private String uploadDir;

	public LoanInquiryServiceImpl(LoanInquiryRepository loanInquiryRepository,
			UserRepository userRepository,
			EmailService emailService) {
		this.loanInquiryRepository = loanInquiryRepository;
		this.userRepository = userRepository;
		this.emailService = emailService;
	}

	// ----------------------------------------------------------------
	// CREATE
	// ----------------------------------------------------------------

	@Override
	public LoanInquiryDto createInquiry(LoanInquiryDto dto, String username) {
		// Find the currently logged-in user
		User user = userRepository.findByUsername(username)
				.orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

		// Build the entity from the DTO
		LoanInquiry inquiry = LoanInquiry.builder()
				.user(user)
				.loanType(dto.getLoanType())
				.fullName(dto.getFullName())
				.email(dto.getEmail())
				.mobileNumber(dto.getMobileNumber())
				.address(dto.getAddress())
				.workType(dto.getWorkType())
				.organizationName(dto.getOrganizationName())
				.annualIncome(dto.getAnnualIncome())
				.requestedAmount(dto.getRequestedAmount())
				.requestedTenureMonths(dto.getRequestedTenureMonths())
				.pastLoan(dto.getPastLoan())
				.panCard(dto.getPanCard())
				.status(LoanStatus.PENDING) // Always start as PENDING
				.build();

		LoanInquiry saved = loanInquiryRepository.save(inquiry);
		return mapToDto(saved);
	}

	// ----------------------------------------------------------------
	// READ
	// ----------------------------------------------------------------

	@Override
	public List<LoanInquiryDto> getMyInquiries(String username) {
		User user = userRepository.findByUsername(username)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		return loanInquiryRepository.findByUserId(user.getId())
				.stream()
				.map(this::mapToDto)
				.collect(Collectors.toList());
	}

	@Override
	public LoanInquiryDto getInquiryById(Long id, String username) {
		LoanInquiry inquiry = loanInquiryRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Loan inquiry not found with ID: " + id));

		// Security check: customers can only see their own applications
		User user = userRepository.findByUsername(username)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		boolean isAdmin = user.getRoles().stream()
				.anyMatch(role -> role.getName().equals("ROLE_ADMIN"));

		if (!isAdmin && !inquiry.getUser().getId().equals(user.getId())) {
			throw new AccessDeniedException("You do not have permission to view this application.");
		}

		return mapToDto(inquiry);
	}

	@Override
	public Page<LoanInquiryDto> getAllInquiries(int page, int size, String sortBy, String direction, String status,
			String search) {
		// Determine sort direction
		Sort.Direction sortDirection = "desc".equalsIgnoreCase(direction)
				? Sort.Direction.DESC
				: Sort.Direction.ASC;

		Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortBy));

		Page<LoanInquiry> inquiriesPage;

		// Apply filters: status + search
		if (status != null && !status.isBlank()) {
			LoanStatus loanStatus = LoanStatus.valueOf(status.toUpperCase());
			inquiriesPage = loanInquiryRepository.findByStatus(loanStatus, pageable);
		} else if (search != null && !search.isBlank()) {
			inquiriesPage = loanInquiryRepository.findByFullNameContainingIgnoreCase(search, pageable);
		} else {
			inquiriesPage = loanInquiryRepository.findAll(pageable);
		}

		return inquiriesPage.map(this::mapToDto);
	}

	// ----------------------------------------------------------------
	// UPDATE STATUS (Admin action with email notification)
	// ----------------------------------------------------------------

	@Override
	public LoanInquiryDto updateStatus(Long id, StatusUpdateDto dto, String adminUsername) {
		LoanInquiry inquiry = loanInquiryRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Loan inquiry not found with ID: " + id));

		// Update the status
		LoanStatus newStatus = LoanStatus.valueOf(dto.getStatus().toUpperCase());
		inquiry.setStatus(newStatus);
		inquiry.setAdminNote(dto.getAdminNote());
		inquiry.setRejectionReason(dto.getRejectionReason());
		inquiry.setReviewedByAdmin(adminUsername);

		LoanInquiry updated = loanInquiryRepository.save(inquiry);

		// Send email notification to customer (async - doesn't block the response)
		if (newStatus == LoanStatus.APPROVED || newStatus == LoanStatus.REJECTED) {
			emailService.sendStatusUpdateEmail(
					inquiry.getUser().getEmail(),
					inquiry.getUser().getFullName(),
					inquiry.getLoanType().name(),
					newStatus.name(),
					dto.getRejectionReason());
		}

		return mapToDto(updated);
	}

	// ----------------------------------------------------------------
	// DOCUMENT UPLOAD
	// ----------------------------------------------------------------

	@Override
	public LoanInquiryDto uploadDocument(Long inquiryId, String documentType, MultipartFile file, String username) {
		LoanInquiry inquiry = loanInquiryRepository.findById(inquiryId)
				.orElseThrow(() -> new ResourceNotFoundException("Loan inquiry not found: " + inquiryId));

		// Verify the user owns this application
		if (!inquiry.getUser().getUsername().equals(username)) {
			throw new AccessDeniedException("You can only upload documents for your own applications.");
		}

		// Validate file type (only images and PDFs)
		String contentType = file.getContentType();
		if (contentType == null ||
				(!contentType.startsWith("image/") && !contentType.equals("application/pdf"))) {
			throw new IllegalArgumentException("Only image files and PDFs are allowed.");
		}

		// Create the upload directory if it doesn't exist
		Path uploadPath = Paths.get(uploadDir, "inquiry-" + inquiryId);
		try {
			Files.createDirectories(uploadPath);

			// Create a unique filename to prevent overwrites
			String extension = file.getOriginalFilename() != null
					? file.getOriginalFilename().substring(file.getOriginalFilename().lastIndexOf("."))
					: ".jpg";
			String fileName = documentType + "_" + System.currentTimeMillis() + extension;
			Path filePath = uploadPath.resolve(fileName);

			// Save the file to disk
			Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

			// Save the file path to the database field based on document type
			String relativePath = "/" + uploadDir + "/inquiry-" + inquiryId + "/" + fileName;
			switch (documentType.toLowerCase()) {
				case "pan_card" -> inquiry.setPanCardDocumentPath(relativePath);
				case "aadhaar" -> inquiry.setAadhaarDocumentPath(relativePath);
				case "salary_slip" -> inquiry.setSalarySlipDocumentPath(relativePath);
				default -> throw new IllegalArgumentException("Unknown document type: " + documentType);
			}

		} catch (IOException e) {
			throw new RuntimeException("Failed to store file: " + e.getMessage());
		}

		LoanInquiry saved = loanInquiryRepository.save(inquiry);
		return mapToDto(saved);
	}

	// ----------------------------------------------------------------
	// DASHBOARD STATS
	// ----------------------------------------------------------------

	@Override
	public DashboardStatsDto getDashboardStats() {
		return DashboardStatsDto.builder()
				.totalInquiries(loanInquiryRepository.count())
				.pendingCount(loanInquiryRepository.countByStatus(LoanStatus.PENDING))
				.underReviewCount(loanInquiryRepository.countByStatus(LoanStatus.UNDER_REVIEW))
				.approvedCount(loanInquiryRepository.countByStatus(LoanStatus.APPROVED))
				.rejectedCount(loanInquiryRepository.countByStatus(LoanStatus.REJECTED))
				.totalCustomers(userRepository.count())
				.build();
	}

	// ----------------------------------------------------------------
	// DELETE
	// ----------------------------------------------------------------

	@Override
	public void deleteInquiry(Long id) {
		LoanInquiry inquiry = loanInquiryRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Loan inquiry not found with ID: " + id));
		loanInquiryRepository.delete(inquiry);
	}

	// ----------------------------------------------------------------
	// EXCEL EXPORT (Apache POI)
	// ----------------------------------------------------------------

	@Override
	public ByteArrayInputStream exportToExcel() {
		List<LoanInquiry> inquiries = loanInquiryRepository.findAll();

		try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
			Sheet sheet = workbook.createSheet("Loan Inquiries");

			// --- Style the header row ---
			CellStyle headerStyle = workbook.createCellStyle();
			headerStyle.setFillForegroundColor(IndexedColors.INDIGO.getIndex());
			headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
			Font headerFont = workbook.createFont();
			headerFont.setBold(true);
			headerFont.setColor(IndexedColors.WHITE.getIndex());
			headerStyle.setFont(headerFont);

			// Create header row
			String[] columns = { "ID", "Applicant Name", "Email", "Phone", "Loan Type",
					"Requested Amount (₹)", "Tenure (Months)", "Annual Income (₹)",
					"Work Type", "PAN Card", "Status", "Applied On", "Reviewed By" };

			Row headerRow = sheet.createRow(0);
			for (int i = 0; i < columns.length; i++) {
				Cell cell = headerRow.createCell(i);
				cell.setCellValue(columns[i]);
				cell.setCellStyle(headerStyle);
			}

			// Fill data rows
			DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm");
			int rowNum = 1;
			for (LoanInquiry inquiry : inquiries) {
				Row row = sheet.createRow(rowNum++);
				row.createCell(0).setCellValue(inquiry.getId());
				row.createCell(1).setCellValue(inquiry.getFullName());
				row.createCell(2).setCellValue(inquiry.getEmail());
				row.createCell(3).setCellValue(inquiry.getMobileNumber());
				row.createCell(4).setCellValue(inquiry.getLoanType().name().replace("_", " "));
				row.createCell(5).setCellValue(inquiry.getRequestedAmount());
				row.createCell(6).setCellValue(inquiry.getRequestedTenureMonths());
				row.createCell(7).setCellValue(inquiry.getAnnualIncome());
				row.createCell(8).setCellValue(inquiry.getWorkType());
				row.createCell(9).setCellValue(inquiry.getPanCard());
				row.createCell(10).setCellValue(inquiry.getStatus().name());
				row.createCell(11)
						.setCellValue(inquiry.getCreatedAt() != null ? inquiry.getCreatedAt().format(formatter) : "");
				row.createCell(12)
						.setCellValue(inquiry.getReviewedByAdmin() != null ? inquiry.getReviewedByAdmin() : "");
			}

			// Auto-size all columns
			for (int i = 0; i < columns.length; i++) {
				sheet.autoSizeColumn(i);
			}

			workbook.write(out);
			return new ByteArrayInputStream(out.toByteArray());

		} catch (IOException e) {
			throw new RuntimeException("Failed to generate Excel file: " + e.getMessage());
		}
	}

	// ----------------------------------------------------------------
	// PDF GENERATION (Simple text-based, no iText needed)
	// ----------------------------------------------------------------

	@Override
	public ByteArrayInputStream generateLoanPdf(Long inquiryId) {
		LoanInquiry inquiry = loanInquiryRepository.findById(inquiryId)
				.orElseThrow(() -> new ResourceNotFoundException("Loan inquiry not found: " + inquiryId));

		// Generate a simple structured text representation
		// (A full iText implementation can be added as an enhancement)
		StringBuilder content = new StringBuilder();
		content.append("====================================\n");
		content.append("  NAVKAR FINANCE - LOAN APPLICATION\n");
		content.append("====================================\n\n");
		content.append("Application ID  : ").append(inquiry.getId()).append("\n");
		content.append("Date Applied    : ").append(inquiry.getCreatedAt()).append("\n");
		content.append("Status          : ").append(inquiry.getStatus()).append("\n\n");
		content.append("--- PERSONAL INFORMATION ---\n");
		content.append("Name            : ").append(inquiry.getFullName()).append("\n");
		content.append("Email           : ").append(inquiry.getEmail()).append("\n");
		content.append("Mobile          : ").append(inquiry.getMobileNumber()).append("\n");
		content.append("Address         : ").append(inquiry.getAddress()).append("\n\n");
		content.append("--- LOAN DETAILS ---\n");
		content.append("Loan Type       : ").append(inquiry.getLoanType().name().replace("_", " ")).append("\n");
		content.append("Amount Requested: ₹").append(inquiry.getRequestedAmount()).append("\n");
		content.append("Tenure          : ").append(inquiry.getRequestedTenureMonths()).append(" months\n");
		content.append("Annual Income   : ₹").append(inquiry.getAnnualIncome()).append("\n");
		content.append("PAN Card        : ").append(inquiry.getPanCard()).append("\n");

		return new ByteArrayInputStream(content.toString().getBytes());
	}

	// ----------------------------------------------------------------
	// HELPER: Convert Entity → DTO
	// ----------------------------------------------------------------

	/**
	 * Maps a LoanInquiry entity to a LoanInquiryDto.
	 * This is used everywhere we need to return data to the frontend.
	 */
	private LoanInquiryDto mapToDto(LoanInquiry inquiry) {
		LoanInquiryDto dto = new LoanInquiryDto();
		dto.setId(inquiry.getId());
		dto.setUserId(inquiry.getUser() != null ? inquiry.getUser().getId() : null);
		dto.setUserName(inquiry.getUser() != null ? inquiry.getUser().getFullName() : null);
		dto.setLoanType(inquiry.getLoanType());
		dto.setStatus(inquiry.getStatus());
		dto.setFullName(inquiry.getFullName());
		dto.setEmail(inquiry.getEmail());
		dto.setMobileNumber(inquiry.getMobileNumber());
		dto.setAddress(inquiry.getAddress());
		dto.setWorkType(inquiry.getWorkType());
		dto.setOrganizationName(inquiry.getOrganizationName());
		dto.setAnnualIncome(inquiry.getAnnualIncome());
		dto.setRequestedAmount(inquiry.getRequestedAmount());
		dto.setRequestedTenureMonths(inquiry.getRequestedTenureMonths());
		dto.setPastLoan(inquiry.getPastLoan());
		dto.setPanCard(inquiry.getPanCard());
		dto.setAdminNote(inquiry.getAdminNote());
		dto.setRejectionReason(inquiry.getRejectionReason());
		dto.setReviewedByAdmin(inquiry.getReviewedByAdmin());
		dto.setPanCardDocumentUrl(inquiry.getPanCardDocumentPath());
		dto.setAadhaarDocumentUrl(inquiry.getAadhaarDocumentPath());
		dto.setSalarySlipDocumentUrl(inquiry.getSalarySlipDocumentPath());
		dto.setCreatedAt(inquiry.getCreatedAt());
		dto.setUpdatedAt(inquiry.getUpdatedAt());
		return dto;
	}
}
