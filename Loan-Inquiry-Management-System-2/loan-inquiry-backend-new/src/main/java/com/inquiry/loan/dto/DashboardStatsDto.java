package com.inquiry.loan.dto;

import lombok.*;

/**
 * DASHBOARD STATS DTO
 * -------------------
 * Contains aggregated statistics for the Admin Dashboard.
 * The frontend uses this to render KPI cards and pie charts.
 */
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DashboardStatsDto {

    // Total number of loan applications ever submitted
    private long totalInquiries;

    // Breakdown by status
    private long pendingCount;
    private long underReviewCount;
    private long approvedCount;
    private long rejectedCount;

    // Total registered customers
    private long totalCustomers;

    // Total amount requested across all approved loans
    private double totalApprovedAmount;
}
