package com.codewithjupi.RESQAI.dto.request;

import com.codewithjupi.RESQAI.entity.Responder.ResponderType;
import com.codewithjupi.RESQAI.entity.Responder.AvailabilityStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResponderRequest {
    private String name;
    private ResponderType type;
    private String contactNumber;
    private String vehicleId;
    private AvailabilityStatus status;
    private Double currentLatitude;
    private Double currentLongitude;
    private String currentLocation;
    private Integer capacityLimit;
    private Integer currentLoad;
    private UUID userId; // To link with an existing user, or create a new one.
}