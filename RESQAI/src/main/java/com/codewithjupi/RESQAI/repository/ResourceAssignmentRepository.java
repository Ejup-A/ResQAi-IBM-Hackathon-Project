package com.codewithjupi.RESQAI.repository;

import com.codewithjupi.RESQAI.entity.Incident;
import com.codewithjupi.RESQAI.entity.ResourceAssignment;
import com.codewithjupi.RESQAI.entity.Responder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ResourceAssignmentRepository extends JpaRepository<ResourceAssignment, UUID> {

    List<ResourceAssignment> findByIncidentId(UUID incidentId);

    List<ResourceAssignment> findByResponderId(UUID responderId);

    List<ResourceAssignment> findByStatus(ResourceAssignment.AssignmentStatus status);

    @Query("SELECT ra FROM ResourceAssignment ra WHERE ra.responder.id = :responderId AND ra.status IN :statuses")
    List<ResourceAssignment> findByResponderIdAndStatusIn(@Param("responderId") UUID responderId,
                                                           @Param("statuses") List<ResourceAssignment.AssignmentStatus> statuses);

    @Query("SELECT ra FROM ResourceAssignment ra WHERE ra.incident.id = :incidentId AND ra.status IN :statuses")
    List<ResourceAssignment> findByIncidentIdAndStatusIn(@Param("incidentId") UUID incidentId,
                                                           @Param("statuses") List<ResourceAssignment.AssignmentStatus> statuses);

    Optional<ResourceAssignment> findByIncidentAndResponderAndStatusNotIn(Incident incident, Responder responder, List<ResourceAssignment.AssignmentStatus> statuses);

    List<ResourceAssignment> findByResponder(Responder responder);

    @Query("SELECT COUNT(ra) > 0 FROM ResourceAssignment ra WHERE ra.responder.id = :responderId " +
           "AND ra.status IN ('PENDING', 'ACCEPTED', 'EN_ROUTE', 'ON_SITE')")
    boolean hasActiveAssignment(@Param("responderId") UUID responderId);

    @Query("SELECT ra FROM ResourceAssignment ra WHERE ra.responder.id = :responderId " +
           "AND ra.status IN ('PENDING', 'ACCEPTED', 'EN_ROUTE', 'ON_SITE')")
    Optional<ResourceAssignment> findActiveAssignmentByResponderId(@Param("responderId") UUID responderId);
}

// Made with Bob
