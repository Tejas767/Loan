package com.inquiry.loan.repository;

import com.inquiry.loan.entity.LoanInquiry;
import com.inquiry.loan.entity.LoanStatus;
import com.inquiry.loan.entity.LoanType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * LOAN INQUIRY REPOSITORY
 * -----------------------
 * Provides database access for loan application records.
 * Spring Data JPA auto-generates the SQL based on method names.
 *
 * The Pageable parameter allows us to implement pagination and sorting.
 * Example: "Give me page 2, 10 results per page, sorted by createdAt DESC"
 */
@Repository
public interface LoanInquiryRepository extends JpaRepository<LoanInquiry, Long> {

    // Get all inquiries for a specific user (Customer's "My Applications" page)
    List<LoanInquiry> findByUserId(Long userId);

    // Get all inquiries with a specific status (Admin filter feature)
    Page<LoanInquiry> findByStatus(LoanStatus status, Pageable pageable);

    // Get all inquiries by loan type (Admin filter)
    Page<LoanInquiry> findByLoanType(LoanType loanType, Pageable pageable);

    // Get all inquiries with pagination (Admin dashboard)
    Page<LoanInquiry> findAll(Pageable pageable);

    // Get total count of inquiries per status (for Admin dashboard KPI cards)
    long countByStatus(LoanStatus status);

    // Search by customer name (Admin search bar)
    Page<LoanInquiry> findByFullNameContainingIgnoreCase(String name, Pageable pageable);

    // Dashboard statistics: count inquiries per loan type
    @Query("SELECT li.loanType, COUNT(li) FROM LoanInquiry li GROUP BY li.loanType")
    List<Object[]> countByLoanType();

    // Get recent N inquiries (for Admin dashboard recent activity feed)
    List<LoanInquiry> findTop5ByOrderByCreatedAtDesc();
}
