package com.codewithjupi.RESQAI.dto.request;

import com.codewithjupi.RESQAI.entity.Incident;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IncidentRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 200, message = "Title must be between 5 and 200 characters")
    private String title;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    @NotNull(message = "Category is required")
    private Incident.IncidentCategory category;

    @NotNull(message = "Severity is required")
    private Incident.SeverityLevel severity;

    @NotNull(message = "Latitude is required")
    @DecimalMin(value = "-90.0", message = "Latitude must be between -90 and 90")
    @DecimalMax(value = "90.0", message = "Latitude must be between -90 and 90")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    @DecimalMin(value = "-180.0", message = "Longitude must be between -180 and 180")
    @DecimalMax(value = "180.0", message = "Longitude must be between -180 and 180")
    private Double longitude;

    @NotBlank(message = "Location description is required")
    @Size(max = 500, message = "Location description must not exceed 500 characters")
    private String locationDescription;

    @Min(value = 0, message = "Estimated affected people must be non-negative")
    private Integer estimatedAffectedPeople;

    @Min(value = 0, message = "Urgency score must be between 0 and 10")
    @Max(value = 10, message = "Urgency score must be between 0 and 10")
    private Integer urgencyScore;
}

// Made with Bob
