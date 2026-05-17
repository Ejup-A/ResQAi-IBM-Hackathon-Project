# ResQ AI - Deployment Guide

## 📋 Table of Contents
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Environment Configuration](#environment-configuration)
- [Docker Deployment](#docker-deployment)
- [Manual Deployment](#manual-deployment)
- [Security Considerations](#security-considerations)
- [Monitoring and Maintenance](#monitoring-and-maintenance)
- [Troubleshooting](#troubleshooting)

---

## 🔧 Prerequisites

### Required Software
- **Docker**: 20.10+ and Docker Compose 2.0+
- **Java**: JDK 21 (for manual deployment)
- **PostgreSQL**: 16+ (for manual deployment)
- **Maven**: 3.8+ (for manual deployment)

### System Requirements
- **Minimum**: 2 CPU cores, 4GB RAM, 20GB disk
- **Recommended**: 4 CPU cores, 8GB RAM, 50GB disk
- **Production**: 8+ CPU cores, 16GB+ RAM, 100GB+ disk

---

## 🚀 Quick Start

### 1. Clone and Configure

```bash
# Clone the repository
git clone <repository-url>
cd RESQAI

# Copy environment template
cp .env.example .env

# Edit .env with your configuration
nano .env  # or use your preferred editor
```

### 2. Deploy with Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f resqai-app

# Check service status
docker-compose ps
```

### 3. Verify Deployment

```bash
# Health check
curl http://localhost:8080/actuator/health

# API documentation
open http://localhost:8080/swagger-ui.html
```

---

## ⚙️ Environment Configuration

### Required Environment Variables

Create a `.env` file based on `.env.example`:

```bash
# Database Configuration
DB_NAME=resqai_db
DB_USERNAME=postgres
DB_PASSWORD=your_secure_password_here
DB_PORT=5432

# JWT Security (CRITICAL - Generate new secret!)
JWT_SECRET=$(openssl rand -hex 32)
JWT_EXPIRATION=86400000

# Application
SERVER_PORT=8080
SPRING_PROFILES_ACTIVE=prod
```

### Generate Secure JWT Secret

```bash
# Generate a secure 256-bit secret
openssl rand -hex 32

# Or use this command to update .env directly
echo "JWT_SECRET=$(openssl rand -hex 32)" >> .env
```

### Environment Profiles

- **dev**: Development with debug logging
- **staging**: Pre-production testing
- **prod**: Production with optimized settings

---

## 🐳 Docker Deployment

### Standard Deployment

```bash
# Build and start services
docker-compose up -d

# Scale application instances
docker-compose up -d --scale resqai-app=3

# Stop services
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v
```

### With pgAdmin (Database Management)

```bash
# Start with pgAdmin
docker-compose --profile tools up -d

# Access pgAdmin at http://localhost:5050
# Default credentials in .env file
```

### Production Deployment

```bash
# Build optimized image
docker-compose build --no-cache

# Start with resource limits
docker-compose up -d

# View resource usage
docker stats resqai-app resqai-postgres
```

### Docker Commands Reference

```bash
# View logs
docker-compose logs -f [service-name]

# Execute commands in container
docker-compose exec resqai-app sh

# Restart specific service
docker-compose restart resqai-app

# Update and restart
docker-compose pull
docker-compose up -d

# Backup database
docker-compose exec postgres pg_dump -U postgres resqai_db > backup.sql

# Restore database
docker-compose exec -T postgres psql -U postgres resqai_db < backup.sql
```

---

## 🔨 Manual Deployment

### 1. Database Setup

```bash
# Install PostgreSQL 16
sudo apt-get install postgresql-16

# Create database and user
sudo -u postgres psql
CREATE DATABASE resqai_db;
CREATE USER resqai_user WITH ENCRYPTED PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE resqai_db TO resqai_user;
\q
```

### 2. Application Build

```bash
# Navigate to project directory
cd RESQAI

# Build with Maven
./mvnw clean package -DskipTests

# Or with tests
./mvnw clean package
```

### 3. Run Application

```bash
# Set environment variables
export DB_URL=jdbc:postgresql://localhost:5432/resqai_db
export DB_USERNAME=resqai_user
export DB_PASSWORD=secure_password
export JWT_SECRET=$(openssl rand -hex 32)

# Run application
java -jar target/RESQAI-0.0.1-SNAPSHOT.jar

# Or with custom JVM options
java -Xmx2g -Xms1g -XX:+UseG1GC \
  -jar target/RESQAI-0.0.1-SNAPSHOT.jar
```

### 4. Systemd Service (Linux)

Create `/etc/systemd/system/resqai.service`:

```ini
[Unit]
Description=ResQ AI Emergency Response System
After=postgresql.service

[Service]
Type=simple
User=resqai
WorkingDirectory=/opt/resqai
EnvironmentFile=/opt/resqai/.env
ExecStart=/usr/bin/java -jar /opt/resqai/RESQAI-0.0.1-SNAPSHOT.jar
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:

```bash
sudo systemctl daemon-reload
sudo systemctl enable resqai
sudo systemctl start resqai
sudo systemctl status resqai
```

---

## 🔒 Security Considerations

### Production Security Checklist

- [ ] **Change all default passwords**
- [ ] **Generate new JWT secret** (256-bit minimum)
- [ ] **Enable HTTPS/TLS** (use reverse proxy like Nginx)
- [ ] **Restrict CORS origins** to actual frontend domains
- [ ] **Disable Swagger** in production (`SWAGGER_ENABLED=false`)
- [ ] **Set `JPA_SHOW_SQL=false`** in production
- [ ] **Use secrets management** (AWS Secrets Manager, Azure Key Vault)
- [ ] **Enable database SSL/TLS** connections
- [ ] **Implement rate limiting** (use API Gateway or Nginx)
- [ ] **Set up firewall rules** (allow only necessary ports)
- [ ] **Regular security updates** (OS, Java, dependencies)
- [ ] **Implement backup strategy** (automated daily backups)
- [ ] **Set up monitoring and alerting**
- [ ] **Configure log rotation**
- [ ] **Use non-root user** for application

### Nginx Reverse Proxy (HTTPS)

```nginx
server {
    listen 443 ssl http2;
    server_name resqai.example.com;

    ssl_certificate /etc/ssl/certs/resqai.crt;
    ssl_certificate_key /etc/ssl/private/resqai.key;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /ws {
        proxy_pass http://localhost:8080/ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

---

## 📊 Monitoring and Maintenance

### Health Checks

```bash
# Application health
curl http://localhost:8080/actuator/health

# Database connection
docker-compose exec postgres pg_isready

# View metrics
curl http://localhost:8080/actuator/metrics
```

### Log Management

```bash
# View application logs
docker-compose logs -f resqai-app

# View last 100 lines
docker-compose logs --tail=100 resqai-app

# Export logs
docker-compose logs resqai-app > app-logs.txt
```

### Database Backup

```bash
# Automated backup script
#!/bin/bash
BACKUP_DIR="/backups/resqai"
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T postgres pg_dump -U postgres resqai_db | gzip > "$BACKUP_DIR/backup_$DATE.sql.gz"

# Keep only last 7 days
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete
```

### Performance Monitoring

```bash
# Container resource usage
docker stats resqai-app

# Database connections
docker-compose exec postgres psql -U postgres -c "SELECT count(*) FROM pg_stat_activity;"

# JVM metrics
curl http://localhost:8080/actuator/metrics/jvm.memory.used
```

---

## 🔍 Troubleshooting

### Common Issues

#### Application Won't Start

```bash
# Check logs
docker-compose logs resqai-app

# Verify database connection
docker-compose exec postgres psql -U postgres -d resqai_db -c "SELECT 1;"

# Check environment variables
docker-compose exec resqai-app env | grep DB_
```

#### Database Connection Failed

```bash
# Verify PostgreSQL is running
docker-compose ps postgres

# Check database logs
docker-compose logs postgres

# Test connection
docker-compose exec postgres psql -U postgres -d resqai_db
```

#### JWT Authentication Issues

```bash
# Verify JWT secret is set
docker-compose exec resqai-app env | grep JWT_SECRET

# Check token expiration
# Default: 86400000ms (24 hours)

# Generate new secret
openssl rand -hex 32
```

#### Out of Memory

```bash
# Increase JVM heap size
# Edit docker-compose.yml:
JAVA_OPTS: "-Xmx2g -Xms1g"

# Or for manual deployment:
java -Xmx2g -Xms1g -jar app.jar
```

### Debug Mode

```bash
# Enable debug logging
docker-compose exec resqai-app sh -c 'export LOG_LEVEL_APP=DEBUG && java -jar app.jar'

# Or update .env:
LOG_LEVEL_APP=DEBUG
LOG_LEVEL_SPRING=DEBUG
LOG_LEVEL_SQL=DEBUG
```

### Reset Everything

```bash
# Stop and remove all containers, volumes, and networks
docker-compose down -v

# Remove images
docker-compose down --rmi all

# Clean rebuild
docker-compose build --no-cache
docker-compose up -d
```

---

## 📞 Support

For issues and questions:
- **Documentation**: Check README.md and API_EXAMPLES.md
- **Logs**: Always check application and database logs first
- **Health**: Verify `/actuator/health` endpoint
- **GitHub Issues**: Report bugs and feature requests

---

## 📝 License

This project is part of the ResQ AI Emergency Response System.