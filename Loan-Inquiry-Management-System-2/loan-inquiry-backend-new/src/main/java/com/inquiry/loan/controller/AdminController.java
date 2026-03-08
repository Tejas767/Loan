package com.inquiry.loan.controller;

import com.inquiry.loan.dto.*;
import com.inquiry.loan.service.LoanInquiryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.data.domain.Page;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;

/**
 * ADMIN CONTROLLER
 * ----------------
 * Protected endpoints only accessible to users with ROLE_ADMIN.
 * Spring Security enforces this via the SecurityConfig rule:
 * .requestMatchers("/api/admin/**").hasRole("ADMIN")
 *
 * Routes:
 * GET /api/admin/inquiries → All inquiries (paginated, filterable)
 * PATCH /api/admin/inquiries/{id}/status → Approve/Reject an application
 * DELETE /api/admin/inquiries/{id} → Delete an inquiry
 * GET /api/admin/dashboard/stats → Dashboard KPI data
 * GET /api/admin/export/excel → Download all as Excel
 */
@RestController
@RequestMapping("/api/admin")
@AllArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin", description = "Admin-only endpoints for managing and reporting on loan applications")
public class AdminController {

    private final LoanInquiryService loanInquiryService;

    @Operation(summary = "Get all loan inquiries with pagination, filtering, and search")
    @GetMapping("/inquiries")
    public ResponseEntity<Page<LoanInquiryDto>> getAllInquiries(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {

        Page<LoanInquiryDto> inquiries = loanInquiryService.getAllInquiries(page, size, sortBy, direction, status,
                search);
        return ResponseEntity.ok(inquiries);
    }

    @Operation(summary = "Update the status of a loan application (Approve / Reject / Under Review)")
    @PatchMapping("/inquiries/{id}/status")
    public ResponseEntity<LoanInquiryDto> updateStatus(
            @PathVariable Long id,
            @RequestBody StatusUpdateDto dto,
            @AuthenticationPrincipal UserDetails adminUser) {

        LoanInquiryDto updated = loanInquiryService.updateStatus(id, dto, adminUser.getUsername());
        return ResponseEntity.ok(updated);
    }

    @Operation(summary = "Delete a loan inquiry permanently")
    @DeleteMapping("/inquiries/{id}")
    public ResponseEntity<String> deleteInquiry(@PathVariable Long id) {
        loanInquiryService.deleteInquiry(id);
        return ResponseEntity.ok("Loan inquiry #" + id + " deleted successfully.");
    }

    @Operation(summary = "Get admin dashboard statistics")
    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStatsDto> getDashboardStats() {
        DashboardStatsDto stats = loanInquiryService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }

    @Operation(summary = "Export all loan inquiries to an Excel (.xlsx) file")
    @GetMapping("/export/excel")
    public ResponseEntity<InputStreamResource> exportToExcel() {
        ByteArrayInputStream excelStream = loanInquiryService.exportToExcel();

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=navkar-finance-inquiries.xlsx");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(
                        MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(new InputStreamResource(excelStream));
    }
}
