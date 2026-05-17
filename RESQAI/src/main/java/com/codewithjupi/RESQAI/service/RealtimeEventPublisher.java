package com.codewithjupi.RESQAI.service;

import com.codewithjupi.RESQAI.dto.response.IncidentResponse;
import com.codewithjupi.RESQAI.dto.response.ResponderResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RealtimeEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public void publishIncident(IncidentResponse incident, String eventType) {
        if (incident == null) {
            return;
        }
        messagingTemplate.convertAndSend("/topic/incidents", wrap(eventType, incident));
    }

    public void publishResponder(ResponderResponse responder, String eventType) {
        if (responder == null) {
            return;
        }
        messagingTemplate.convertAndSend("/topic/responders", wrap(eventType, responder));
    }

    private Map<String, Object> wrap(String type, Object payload) {
        Map<String, Object> message = new HashMap<>();
        message.put("type", type);
        message.put("payload", payload);
        message.put("timestamp", Instant.now().toString());
        return message;
    }
}
