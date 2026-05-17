# ResQ AI - AI-Powered Disaster Coordination Platform

A production-grade emergency response management system that uses AI to coordinate disaster relief efforts during earthquakes, floods, fires, and conflict situations.

## 🚀 Features

### Core Capabilities
- **Emergency Report Management**: Submit and track emergency reports with text, voice, and image support
- **AI-Powered Triage**: Automatic severity assessment, category detection, and urgency scoring
- **Spam Detection**: Credibility scoring and fake report filtering
- **Incident Management**: Create, track, and manage emergency incidents
- **Resource Coordination**: Track and assign responders (ambulances, fire brigades, rescue teams)
- **Real-Time Updates**: WebSocket support for live dashboard updates
- **AI Summarization**: Generate operational summaries for command center dashboards

### AI Integration
- Designed for integration with IBM watsonx/Granite models
- Rule-based heuristics as foundation
- Extensible architecture for advanced AI models

## 🏗️ Architecture

### Technology Stack
- **Java 21**
- **Spring Boot 3.5.14**
- **PostgreSQL** (Database)
- **Spring Data JPA** (ORM)
- **Spring Security** (JWT-ready)
- **WebSocket** (Real-time communication)
- **Lombok** (Code generation)
- **MapStruct** (DTO mapping)
- **Springdoc OpenAPI** (API documentation)

### Project Structure
```
src/main/java/com/codewithjupi/RESQAI/
├── config/              # Configuration classes
│   ├── SecurityConfig.java
│   └── WebSocketConfig.java
├── controller/          # REST API controllers
│   ├── AIController.java
│   ├── EmergencyReportController.java
│   ├── IncidentController.java
│   └── ResponderController.java
├── dto/                 # Data Transfer Objects
│   ├── request/
│   └── response/
├── entity/              # JPA entities
│   ├── User.java
│   ├── Incident.java
│   ├── EmergencyReport.java
│   ├── Responder.java
│   └── ResourceAssignment.java
├── exception/           # Exception handling
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   └── ErrorResponse.java
├── repository/          # Data access layer
├── service/             # Business logic
│   ├── AITriageService.java
│   ├── SpamDetectionService.java
│   ├── AISummarizationService.java
│   ├── EmergencyReportService.java
│   ├── IncidentService.java
│   └── ResponderService.java
└── ResqaiApplication.java
```

## 📋 Prerequisites

- Java 21 or higher
- PostgreSQL 14 or higher
- Maven 3.8+
- Git

## 🔧 Setup Instructions

### 1. Clone the Repository
```bash
git clone <repository-url>
cd RESQAI
```

### 2. Configure Database
Create a PostgreSQL database:
```sql
CREATE DATABASE resqai_db;
CREATE USER postgres WITH PASSWORD 'postgres';
GRANT ALL PRIVILEGES ON DATABASE resqai_db TO postgres;
```

### 3. Configure Application
Update `src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/resqai_db
    username: postgres
    password: your_password
```

### 4. Build the Project
```bash
mvn clean install
```

### 5. Run the Application
```bash
mvn spring-boot:run
```

The application will start on `http://localhost:8080`

## 📚 API Documentation

### Swagger UI
Access interactive API documentation at:
```
http://localhost:8080/swagger-ui.html
```

### API Endpoints

#### Emergency Reports
```http
POST   /api/reports                    # Submit emergency report
GET    /api/reports/{id}               # Get report by ID
GET    /api/reports                    # Get all reports (paginated)
GET    /api/reports/status/{status}    # Get reports by status
PATCH  /api/reports/{id}/status        # Update report status
DELETE /api/reports/{id}               # Delete report
```

#### Incidents
```http
POST   /api/incidents                     # Create incident
GET    /api/incidents/{id}                # Get incident by ID
GET    /api/incidents                     # Get all incidents (paginated)
GET    /api/incidents/status/{status}     # Get incidents by status
GET    /api/incidents/severity/{severity} # Get incidents by severity
GET    /api/incidents/category/{category} # Get incidents by category
PUT    /api/incidents/{id}                # Update incident
PATCH  /api/incidents/{id}/status         # Update incident status
PATCH  /api/incidents/{id}/severity       # Update incident severity
DELETE /api/incidents/{id}                # Delete incident
```

#### Responders
```http
POST   /api/responders                  # Register responder
GET    /api/responders/{id}             # Get responder by ID
GET    /api/responders                  # Get all responders (paginated)
GET    /api/responders/available        # Get available responders
GET    /api/responders/type/{type}      # Get responders by type
GET    /api/responders/status/{status}  # Get responders by status
PUT    /api/responders/{id}             # Update responder
PATCH  /api/responders/{id}/status      # Update responder status
PATCH  /api/responders/{id}/location    # Update responder location
DELETE /api/responders/{id}             # Delete responder
```

#### AI Services
```http
GET    /api/ai/summarize                # Generate operational summary
```

### Example API Requests

#### Submit Emergency Report
```bash
curl -X POST http://localhost:8080/api/reports?reporterId=<uuid> \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Building collapsed after earthquake, multiple people trapped",
    "reportType": "TEXT",
    "latitude": 41.9981,
    "longitude": 21.4254,
    "locationDescription": "Downtown Skopje, near main square"
  }'
```

#### Create Incident
```bash
curl -X POST http://localhost:8080/api/incidents?createdById=<uuid> \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Building Collapse - Downtown",
    "description": "5-story building collapsed, rescue operations ongoing",
    "category": "BUILDING_COLLAPSE",
    "severity": "CRITICAL",
    "latitude": 41.9981,
    "longitude": 21.4254,
    "locationDescription": "Downtown Skopje",
    "estimatedAffectedPeople": 50,
    "urgencyScore": 10
  }'
```

#### Register Responder
```bash
curl -X POST http://localhost:8080/api/responders \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rescue Team Alpha",
    "type": "RESCUE_TEAM",
    "contactNumber": "+38970123456",
    "vehicleId": "RT-001",
    "status": "AVAILABLE",
    "capacityLimit": 10
  }'
```

#### Get Operational Summary
```bash
curl -X GET http://localhost:8080/api/ai/summarize
```

## 🔐 Security

### Current Configuration
- CORS enabled for all origins (development mode)
- All API endpoints are currently open (no authentication required)
- JWT infrastructure ready for implementation

### Production Recommendations
1. Enable JWT authentication
2. Restrict CORS to specific origins
3. Implement role-based access control (RBAC)
4. Use HTTPS only
5. Set strong JWT secret in environment variables

## 🌐 WebSocket Configuration

### Connection Endpoint
```
ws://localhost:8080/ws
```

### Topics
- `/topic/incidents` - Real-time incident updates
- `/topic/reports` - Real-time report updates
- `/topic/responders` - Real-time responder status updates

### Example WebSocket Client (JavaScript)
```javascript
const socket = new SockJS('http://localhost:8080/ws');
const stompClient = Stomp.over(socket);

stompClient.connect({}, function(frame) {
    console.log('Connected: ' + frame);
    
    stompClient.subscribe('/topic/incidents', function(message) {
        console.log('Incident update:', JSON.parse(message.body));
    });
});
```

## 🤖 AI Services

### AI Triage Service
Analyzes emergency reports to determine:
- **Severity Score** (1-10): Based on keywords and context
- **Category Detection**: Earthquake, flood, fire, medical, etc.
- **Urgency Level** (1-10): Time-sensitive assessment
- **Affected People Estimation**: Based on text analysis
- **Recommended Actions**: Suggested response protocols

### Spam Detection Service
Evaluates report credibility using:
- Content length analysis
- Keyword detection
- Pattern matching
- Punctuation analysis
- Media attachment verification

Returns credibility score (0-100) and flags suspicious reports.

### AI Summarization Service
Generates operational summaries including:
- Total active incidents
- Critical/high severity counts
- Affected population estimates
- Resource availability status
- Urgent action recommendations
- Regional incident distribution

## 📊 Database Schema

### Key Entities
- **User**: System users (citizens, coordinators, admins)
- **EmergencyReport**: Submitted emergency reports with AI analysis
- **Incident**: Verified emergency incidents
- **Responder**: Emergency response units
- **ResourceAssignment**: Responder-to-incident assignments

### Relationships
- User → EmergencyReport (one-to-many)
- User → Incident (one-to-many, as creator)
- Incident → EmergencyReport (one-to-many)
- Incident → Responder (many-to-one, assigned responder)
- Incident → ResourceAssignment (one-to-many)
- Responder → ResourceAssignment (one-to-many)

## 🧪 Testing

### Run Tests
```bash
mvn test
```

### Test Coverage
- Unit tests for services
- Integration tests for repositories
- API endpoint tests

## 📈 Monitoring & Logging

### Log Files
Logs are stored in `logs/resqai.log`

### Log Levels
- **INFO**: General application flow
- **DEBUG**: Detailed debugging information
- **ERROR**: Error conditions

### Actuator Endpoints
```
http://localhost:8080/actuator/health
http://localhost:8080/actuator/info
```

## 🚀 Deployment

### Production Checklist
- [ ] Configure production database
- [ ] Set JWT secret via environment variable
- [ ] Enable HTTPS
- [ ] Configure CORS for specific origins
- [ ] Set up monitoring and alerting
- [ ] Configure backup strategy
- [ ] Set up CI/CD pipeline
- [ ] Enable rate limiting
- [ ] Configure logging aggregation

### Environment Variables
```bash
export SPRING_DATASOURCE_URL=jdbc:postgresql://prod-db:5432/resqai_db
export SPRING_DATASOURCE_USERNAME=prod_user
export SPRING_DATASOURCE_PASSWORD=secure_password
export JWT_SECRET=your-secure-256-bit-secret
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

For support and questions:
- Create an issue in the repository
- Contact the development team

## 🔮 Future Enhancements

- [ ] Integration with IBM watsonx/Granite AI models
- [ ] Mobile application support
- [ ] GIS mapping integration
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] Machine learning model training pipeline
- [ ] SMS/Email notification system
- [ ] Drone coordination module
- [ ] Satellite imagery integration

---

**Built with ❤️ for humanitarian disaster response**