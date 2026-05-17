package com.codewithjupi.RESQAI.dto.response;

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
public class ResponderSummaryResponse {
    private UUID id;
    private String name;
    private ResponderType type;
    private AvailabilityStatus status;
    private String contactNumber;
    private String currentLocation;
}