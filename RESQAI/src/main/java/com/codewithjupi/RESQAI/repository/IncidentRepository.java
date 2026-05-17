package com.codewithjupi.RESQAI.repository;

import com.codewithjupi.RESQAI.entity.Incident;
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
public interface IncidentRepository extends JpaRepository<Incident, UUID> {

    Page<Incident> findByStatus(Incident.IncidentStatus status, Pageable pageable);

    Page<Incident> findBySeverity(Incident.SeverityLevel severity, Pageable pageable);

    Page<Incident> findByCategory(Incident.IncidentCategory category, Pageable pageable);

    @Query("SELECT i FROM Incident i WHERE i.status IN :statuses ORDER BY i.severity DESC, i.urgencyScore DESC")
    List<Incident> findActiveIncidentsByPriority(@Param("statuses") List<Incident.IncidentStatus> statuses);

    @Query("SELECT i FROM Incident i WHERE i.createdAt >= :startDate AND i.createdAt <= :endDate")
    List<Incident> findIncidentsByDateRange(@Param("startDate") LocalDateTime startDate, 
                                            @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(i) FROM Incident i WHERE i.severity = :severity AND i.status IN :statuses")
    Long countBySeverityAndStatusIn(@Param("severity") Incident.SeverityLevel severity, 
                                    @Param("statuses") List<Incident.IncidentStatus> statuses);

    @Query("SELECT i FROM Incident i WHERE i.assignedResponder.id = :responderId")
    List<Incident> findByAssignedResponderId(@Param("responderId") UUID responderId);

    @Query("SELECT i FROM Incident i WHERE i.assignedResponder.id = :responderId AND i.status IN :statuses")
    List<Incident> findByAssignedResponderIdAndStatusIn(@Param("responderId") UUID responderId, 
                                                       @Param("statuses") List<Incident.IncidentStatus> statuses);

    @Query("SELECT i FROM Incident i WHERE i.assignedResponder.id = :responderId AND i.status != 'RESOLVED' ORDER BY i.updatedAt DESC")
    List<Incident> findActiveTasksForResponder(@Param("responderId") UUID responderId);

    @Query("SELECT i FROM Incident i WHERE " +
           "(:category IS NULL OR i.category = :category) AND " +
           "(:severity IS NULL OR i.severity = :severity) AND " +
           "(:status IS NULL OR i.status = :status) AND " +
           "(:responderId IS NULL OR i.assignedResponder.id = :responderId)")
    Page<Incident> findByFilters(@Param("category") Incident.IncidentCategory category,
                                  @Param("severity") Incident.SeverityLevel severity,
                                  @Param("status") Incident.IncidentStatus status,
                                  @Param("responderId") UUID responderId,
                                  Pageable pageable);

}

// Made with Bob
