package com.codewithjupi.RESQAI.repository;

import com.codewithjupi.RESQAI.entity.Responder;
import com.codewithjupi.RESQAI.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ResponderRepository extends JpaRepository<Responder, UUID> {

    List<Responder> findByStatus(Responder.AvailabilityStatus status);

    List<Responder> findByType(Responder.ResponderType type);

    @Query("SELECT r FROM Responder r WHERE r.status = :status AND r.type = :type")
    List<Responder> findByStatusAndType(@Param("status") Responder.AvailabilityStatus status,
                                        @Param("type") Responder.ResponderType type);

    @Query("SELECT r FROM Responder r WHERE r.status = 'AVAILABLE' AND r.currentLoad < r.capacityLimit ORDER BY r.currentLoad ASC")
    List<Responder> findAvailableResponders();

    @Query("SELECT r FROM Responder r ORDER BY CASE WHEN r.status = 'AVAILABLE' THEN 0 WHEN r.status = 'BUSY' THEN 1 ELSE 2 END, r.currentLoad ASC")
    List<Responder> findAllRespondersForAdmin();

    @Query("SELECT r FROM Responder r WHERE " +
           "r.currentLatitude BETWEEN :minLat AND :maxLat AND " +
           "r.currentLongitude BETWEEN :minLon AND :maxLon AND " +
           "r.status = 'AVAILABLE'")
    List<Responder> findAvailableRespondersInArea(@Param("minLat") Double minLat,
                                                   @Param("maxLat") Double maxLat,
                                                   @Param("minLon") Double minLon,
                                                   @Param("maxLon") Double maxLon);

    Optional<Responder> findByUser(User user);

    @Query("SELECT r FROM Responder r WHERE r.user.id = :userId")
    Optional<Responder> findByUserId(@Param("userId") UUID userId);
}

// Made with Bob
