package com.inquiry.loan.service;

import com.inquiry.loan.dto.*;
import com.inquiry.loan.entity.LoanInquiry;
import com.inquiry.loan.entity.LoanStatus;
import org.springframework.data.domain.Page;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.util.List;

/**
 * LOAN INQUIRY SERVICE INTERFACE
 * --------------------------------
 * Defines all business operations related to loan applications.
 */
public interface LoanInquiryService {

	// Create a new loan inquiry (Customer)
	LoanInquiryDto createInquiry(LoanInquiryDto dto, String username);

	// Get all inquiries for the logged-in customer
	List<LoanInquiryDto> getMyInquiries(String username);

	// Get a single inquiry by ID
	LoanInquiryDto getInquiryById(Long id, String username);

	// Get all inquiries with pagination (Admin)
	Page<LoanInquiryDto> getAllInquiries(int page, int size, String sortBy, String direction, String status,
			String search);

	// Update inquiry status (Admin)
	LoanInquiryDto updateStatus(Long id, StatusUpdateDto dto, String adminUsername);

	// Upload a document file for a loan inquiry
	LoanInquiryDto uploadDocument(Long inquiryId, String documentType, MultipartFile file, String username);

	// Get admin dashboard statistics
	DashboardStatsDto getDashboardStats();

	// Delete an inquiry (Admin)
	void deleteInquiry(Long id);

	// Export all inquiries as an Excel file
	ByteArrayInputStream exportToExcel();

	// Generate a PDF summary of a single inquiry
	ByteArrayInputStream generateLoanPdf(Long inquiryId);
}
