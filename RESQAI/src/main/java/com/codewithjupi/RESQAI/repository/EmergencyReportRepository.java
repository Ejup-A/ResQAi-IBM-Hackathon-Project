package com.codewithjupi.RESQAI.repository;

import com.codewithjupi.RESQAI.entity.EmergencyReport;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface EmergencyReportRepository extends JpaRepository<EmergencyReport, UUID> {

    Page<EmergencyReport> findByStatus(EmergencyReport.ReportStatus status, Pageable pageable);

    Page<EmergencyReport> findByReporterId(UUID reporterId, Pageable pageable);

    Page<EmergencyReport> findByIncidentId(UUID incidentId, Pageable pageable);

    List<EmergencyReport> findByStatusAndIsFlagged(EmergencyReport.ReportStatus status, Boolean isFlagged);

    @Query("SELECT r FROM EmergencyReport r WHERE r.status = :status AND r.incident IS NULL ORDER BY r.aiSeverityScore DESC, r.createdAt DESC")
    List<EmergencyReport> findUnassignedReportsByPriority(@Param("status") EmergencyReport.ReportStatus status);

    @Query("SELECT r FROM EmergencyReport r WHERE r.credibilityScore < :threshold AND r.isFlagged = true")
    List<EmergencyReport> findSuspiciousReports(@Param("threshold") Integer threshold);

    @Query("SELECT r FROM EmergencyReport r WHERE r.createdAt >= :startDate AND r.createdAt <= :endDate")
    List<EmergencyReport> findReportsByDateRange(@Param("startDate") LocalDateTime startDate, 
                                                  @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(r) FROM EmergencyReport r WHERE r.status = :status")
    Long countByStatus(@Param("status") EmergencyReport.ReportStatus status);

    @Query("SELECT r FROM EmergencyReport r WHERE " +
           "r.latitude BETWEEN :minLat AND :maxLat AND " +
           "r.longitude BETWEEN :minLon AND :maxLon AND " +
           "r.status = :status")
    List<EmergencyReport> findReportsInArea(@Param("minLat") Double minLat,
                                             @Param("maxLat") Double maxLat,
                                             @Param("minLon") Double minLon,
                                             @Param("maxLon") Double maxLon,
                                             @Param("status") EmergencyReport.ReportStatus status);
}

// Made with Bob
