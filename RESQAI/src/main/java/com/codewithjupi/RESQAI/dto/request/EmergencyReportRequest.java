package com.codewithjupi.RESQAI.dto.request;

import com.codewithjupi.RESQAI.entity.EmergencyReport;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmergencyReportRequest {

    @NotBlank(message = "Content is required")
    @Size(min = 10, max = 5000, message = "Content must be between 10 and 5000 characters")
    private String content;

    @NotNull(message = "Report type is required")
    private EmergencyReport.ReportType reportType;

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

    @Size(max = 1000, message = "Image URL must not exceed 1000 characters")
    private String imageUrl;

    @Size(max = 5000, message = "Voice transcription must not exceed 5000 characters")
    private String voiceTranscription;

    @Size(max = 1000, message = "Media URL must not exceed 1000 characters")
    private String mediaUrl;
}

// Made with Bob
