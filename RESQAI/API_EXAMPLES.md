# ResQ AI - API Examples & Postman Collection

Complete API request examples for testing the ResQ AI platform.

## Base URL
```
http://localhost:8080
```

## 📋 Table of Contents
1. [Emergency Reports](#emergency-reports)
2. [Incidents](#incidents)
3. [Responders](#responders)
4. [AI Services](#ai-services)

---

## Emergency Reports

### 1. Submit Emergency Report (Text)
```http
POST /api/reports?reporterId=123e4567-e89b-12d3-a456-426614174000
Content-Type: application/json

{
  "content": "Severe earthquake felt, building shaking violently. Multiple people injured in collapsed structure near city center.",
  "reportType": "TEXT",
  "latitude": 41.9981,
  "longitude": 21.4254,
  "locationDescription": "Downtown Skopje, Macedonia Square area"
}
```

**Response (201 Created):**
```json
{
  "id": "987e6543-e21b-12d3-a456-426614174001",
  "content": "Severe earthquake felt...",
  "reportType": "TEXT",
  "latitude": 41.9981,
  "longitude": 21.4254,
  "locationDescription": "Downtown Skopje, Macedonia Square area",
  "reporterId": "123e4567-e89b-12d3-a456-426614174000",
  "reporterName": "John Doe",
  "status": "VERIFIED",
  "credibilityScore": 85,
  "isFlagged": false,
  "aiSeverityScore": 9,
  "aiDetectedCategory": "EARTHQUAKE",
  "aiUrgencyLevel": 9,
  "aiEstimatedAffected": 100,
  "aiAnalysisNotes": "AI Analysis: Category detected as EARTHQUAKE. Severity level: CRITICAL. Urgency level: IMMEDIATE.",
  "createdAt": "2026-05-15T16:00:00Z",
  "updatedAt": "2026-05-15T16:00:00Z",
  "verifiedAt": "2026-05-15T16:00:00Z"
}
```

### 2. Submit Report with Image
```http
POST /api/reports?reporterId=123e4567-e89b-12d3-a456-426614174000
Content-Type: application/json

{
  "content": "Massive flooding in residential area. Water level rising rapidly.",
  "reportType": "IMAGE",
  "latitude": 42.0042,
  "longitude": 21.4086,
  "locationDescription": "Residential area, north Skopje",
  "imageUrl": "https://example.com/images/flood-report-001.jpg"
}
```

### 3. Get Report by ID
```http
GET /api/reports/987e6543-e21b-12d3-a456-426614174001
```

### 4. Get All Reports (Paginated)
```http
GET /api/reports?page=0&size=20&sort=createdAt,desc
```

### 5. Get Reports by Status
```http
GET /api/reports/status/PENDING?page=0&size=20
```

**Available Statuses:**
- PENDING
- VERIFIED
- REJECTED
- SPAM
- DUPLICATE
- ASSIGNED_TO_INCIDENT

### 6. Update Report Status
```http
PATCH /api/reports/987e6543-e21b-12d3-a456-426614174001/status?status=VERIFIED
```

---

## Incidents

### 1. Create Incident
```http
POST /api/incidents?createdById=123e4567-e89b-12d3-a456-426614174000
Content-Type: application/json

{
  "title": "Major Earthquake - Downtown Area",
  "description": "Magnitude 6.5 earthquake struck downtown area. Multiple buildings damaged, casualties reported. Emergency services deployed.",
  "category": "EARTHQUAKE",
  "severity": "CRITICAL",
  "latitude": 41.9981,
  "longitude": 21.4254,
  "locationDescription": "Downtown Skopje, Macedonia Square and surrounding area",
  "estimatedAffectedPeople": 500,
  "urgencyScore": 10
}
```

**Response (201 Created):**
```json
{
  "id": "456e7890-e12b-34d5-a678-426614174002",
  "title": "Major Earthquake - Downtown Area",
  "description": "Magnitude 6.5 earthquake struck...",
  "category": "EARTHQUAKE",
  "severity": "CRITICAL",
  "status": "REPORTED",
  "latitude": 41.9981,
  "longitude": 21.4254,
  "locationDescription": "Downtown Skopje, Macedonia Square and surrounding area",
  "estimatedAffectedPeople": 500,
  "urgencyScore": 10,
  "createdById": "123e4567-e89b-12d3-a456-426614174000",
  "createdByName": "Coordinator Smith",
  "reportCount": 0,
  "assignedResourceCount": 0,
  "createdAt": "2026-05-15T16:05:00Z",
  "updatedAt": "2026-05-15T16:05:00Z"
}
```

### 2. Get Incident by ID
```http
GET /api/incidents/456e7890-e12b-34d5-a678-426614174002
```

### 3. Get All Incidents
```http
GET /api/incidents?page=0&size=20&sort=severity,desc
```

### 4. Get Incidents by Status
```http
GET /api/incidents/status/IN_PROGRESS?page=0&size=20
```

**Available Statuses:**
- REPORTED
- VERIFIED
- IN_PROGRESS
- RESOLVED
- CLOSED
- FALSE_ALARM

### 5. Get Incidents by Severity
```http
GET /api/incidents/severity/CRITICAL?page=0&size=20
```

**Available Severity Levels:**
- LOW
- MEDIUM
- HIGH
- CRITICAL

### 6. Get Incidents by Category
```http
GET /api/incidents/category/EARTHQUAKE?page=0&size=20
```

**Available Categories:**
- EARTHQUAKE
- FLOOD
- FIRE
- MEDICAL_EMERGENCY
- MISSING_PERSON
- WAR_CONFLICT
- BUILDING_COLLAPSE
- CHEMICAL_HAZARD
- EXPLOSION
- OTHER

### 7. Update Incident
```http
PUT /api/incidents/456e7890-e12b-34d5-a678-426614174002
Content-Type: application/json

{
  "title": "Major Earthquake - Downtown Area (Updated)",
  "description": "Magnitude 6.5 earthquake. Rescue operations ongoing. 50+ casualties confirmed.",
  "category": "EARTHQUAKE",
  "severity": "CRITICAL",
  "latitude": 41.9981,
  "longitude": 21.4254,
  "locationDescription": "Downtown Skopje",
  "estimatedAffectedPeople": 750,
  "urgencyScore": 10
}
```

### 8. Update Incident Status
```http
PATCH /api/incidents/456e7890-e12b-34d5-a678-426614174002/status?status=IN_PROGRESS
```

### 9. Update Incident Severity
```http
PATCH /api/incidents/456e7890-e12b-34d5-a678-426614174002/severity?severity=HIGH
```

---

## Responders

### 1. Register Responder
```http
POST /api/responders
Content-Type: application/json

{
  "name": "Rescue Team Alpha",
  "type": "RESCUE_TEAM",
  "contactNumber": "+38970123456",
  "vehicleId": "RT-ALPHA-001",
  "status": "AVAILABLE",
  "currentLatitude": 41.9973,
  "currentLongitude": 21.4280,
  "currentLocation": "Fire Station Central",
  "capacityLimit": 10
}
```

**Response (201 Created):**
```json
{
  "id": "789e0123-e45b-67d8-a901-426614174003",
  "name": "Rescue Team Alpha",
  "type": "RESCUE_TEAM",
  "contactNumber": "+38970123456",
  "vehicleId": "RT-ALPHA-001",
  "status": "AVAILABLE",
  "currentLatitude": 41.9973,
  "currentLongitude": 21.4280,
  "currentLocation": "Fire Station Central",
  "capacityLimit": 10,
  "currentLoad": 0,
  "assignedIncidentCount": 0,
  "createdAt": "2026-05-15T16:10:00Z",
  "updatedAt": "2026-05-15T16:10:00Z",
  "lastActiveAt": "2026-05-15T16:10:00Z"
}
```

### 2. Get Responder by ID
```http
GET /api/responders/789e0123-e45b-67d8-a901-426614174003
```

### 3. Get All Responders
```http
GET /api/responders?page=0&size=20
```

### 4. Get Available Responders
```http
GET /api/responders/available
```

### 5. Get Responders by Type
```http
GET /api/responders/type/AMBULANCE
```

**Available Types:**
- AMBULANCE
- FIRE_BRIGADE
- POLICE
- RESCUE_TEAM
- MEDICAL_TEAM
- MILITARY
- VOLUNTEER
- NGO

### 6. Get Responders by Status
```http
GET /api/responders/status/AVAILABLE
```

**Available Statuses:**
- AVAILABLE
- ON_DUTY
- UNAVAILABLE
- OFF_DUTY
- MAINTENANCE

### 7. Update Responder
```http
PUT /api/responders/789e0123-e45b-67d8-a901-426614174003
Content-Type: application/json

{
  "name": "Rescue Team Alpha",
  "type": "RESCUE_TEAM",
  "contactNumber": "+38970123456",
  "vehicleId": "RT-ALPHA-001",
  "status": "ON_DUTY",
  "currentLatitude": 41.9981,
  "currentLongitude": 21.4254,
  "currentLocation": "Incident Site - Downtown",
  "capacityLimit": 10
}
```

### 8. Update Responder Status
```http
PATCH /api/responders/789e0123-e45b-67d8-a901-426614174003/status?status=ON_DUTY
```

### 9. Update Responder Location
```http
PATCH /api/responders/789e0123-e45b-67d8-a901-426614174003/location?latitude=41.9981&longitude=21.4254&location=Incident%20Site
```

---

## AI Services

### 1. Generate Operational Summary
```http
GET /api/ai/summarize
```

**Response (200 OK):**
```json
{
  "overallSummary": "Currently managing 15 active incidents. 3 CRITICAL incidents requiring immediate attention. 5 HIGH severity incidents in progress. Estimated 1250 people affected. Primary concern: earthquake incidents.",
  "totalIncidents": 15,
  "criticalIncidents": 3,
  "highSeverityIncidents": 5,
  "totalAffectedPeople": 1250,
  "incidentsByCategory": {
    "EARTHQUAKE": 8,
    "BUILDING_COLLAPSE": 4,
    "MEDICAL_EMERGENCY": 2,
    "FIRE": 1
  },
  "incidentsByRegion": {
    "Downtown": 6,
    "Northern Region": 5,
    "Eastern Region": 3,
    "Other Areas": 1
  },
  "resourceStatus": "12 of 20 responders available (60.0%). Resource capacity adequate.",
  "urgentActions": "URGENT ACTIONS REQUIRED: 1) EARTHQUAKE at Downtown Skopje - CRITICAL severity. 2) BUILDING_COLLAPSE at North District - CRITICAL severity. 3) MEDICAL_EMERGENCY at City Hospital - HIGH severity.",
  "recommendations": "RECOMMENDATION: Prioritize critical incidents. Consider requesting backup resources. Assign responders to 5 unassigned incidents."
}
```

---

## Error Responses

### 404 Not Found
```json
{
  "timestamp": "2026-05-15T16:00:00Z",
  "status": 404,
  "error": "Not Found",
  "message": "Incident not found with id: 456e7890-e12b-34d5-a678-426614174002"
}
```

### 400 Bad Request (Validation Error)
```json
{
  "timestamp": "2026-05-15T16:00:00Z",
  "status": 400,
  "error": "Validation Failed",
  "message": "Invalid input parameters",
  "validationErrors": {
    "content": "Content is required",
    "latitude": "Latitude must be between -90 and 90"
  }
}
```

### 500 Internal Server Error
```json
{
  "timestamp": "2026-05-15T16:00:00Z",
  "status": 500,
  "error": "Internal Server Error",
  "message": "An unexpected error occurred. Please try again later."
}
```

---

## Postman Collection

Import this JSON into Postman for quick testing:

```json
{
  "info": {
    "name": "ResQ AI API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:8080"
    }
  ]
}
```

---

## Testing Tips

1. **Use UUIDs**: Generate valid UUIDs for reporterId and createdById parameters
2. **Pagination**: Default page size is 20, adjust as needed
3. **Sorting**: Use format `sort=field,direction` (e.g., `sort=createdAt,desc`)
4. **Coordinates**: Use valid latitude (-90 to 90) and longitude (-180 to 180)
5. **Status Updates**: Ensure status transitions are logical (e.g., PENDING → VERIFIED)

---

## WebSocket Testing

Use a WebSocket client to test real-time updates:

```javascript
// Connect to WebSocket
const socket = new SockJS('http://localhost:8080/ws');
const stompClient = Stomp.over(socket);

stompClient.connect({}, function(frame) {
    // Subscribe to incident updates
    stompClient.subscribe('/topic/incidents', function(message) {
        console.log('Incident update:', JSON.parse(message.body));
    });
    
    // Subscribe to report updates
    stompClient.subscribe('/topic/reports', function(message) {
        console.log('Report update:', JSON.parse(message.body));
    });
});
```

---

**For more information, see the main [README.md](README.md)**