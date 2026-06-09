# KALI-CORE V3.0 - Application Prompt

## 🎯 Purpose
KALI-CORE V3.0 is a production-ready penetration testing and target management system designed for security professionals. It provides a centralized platform to manage targets, track assessments, and orchestrate security testing workflows.

## 🏗️ Architecture

### Technology Stack
- **Backend**: FastAPI (Python 3.11-slim)
- **Frontend**: React + Vite + TypeScript
- **Database**: PostgreSQL 16 (Alpine)
- **Orchestration**: Docker Compose 3.8
- **Network**: Isolated bridge network (kali-network: 172.20.0.0/16)

### Services

#### 1. kali_postgres (Database)
- **Image**: postgres:16-alpine
- **Container**: kali-core-postgres
- **Port**: 5432 (internal)
- **Credentials**: 
  - User: `kali`
  - Password: `kali`
  - Database: `kali_core`
- **Volume**: `postgres_data` (named volume for persistence)
- **Healthcheck**: pg_isready every 10s
- **Timezone**: America/Fortaleza

#### 2. kali_backend (API)
- **Image**: Built from backend/Dockerfile
- **Container**: kali-core-backend
- **Port**: 8001 (external)
- **Framework**: FastAPI with Uvicorn
- **Entry Point**: `main_fastapi:app`
- **Healthcheck**: GET /api/targets every 30s
- **Environment**:
  - `DATABASE_URL`: postgresql://kali:kali@kali_postgres:5432/kali_core
  - `ENVIRONMENT`: development
  - `DEBUG`: True
  - `TZ`: America/Fortaleza
- **Volumes**:
  - `./backend:/app` (source code with hot-reload)
  - `./backend/data:/app/data` (data persistence)
- **Depends**: kali_postgres (service_healthy)

#### 3. kali_frontend (Web UI)
- **Image**: Built from frontend/Dockerfile
- **Container**: kali-core-frontend
- **Port**: 5190 (external)
- **Framework**: React + Vite + TypeScript
- **Build Tool**: Vite dev server
- **Environment**:
  - `VITE_API_URL`: http://localhost:8001
  - `VITE_API_BASE`: /api
  - `NODE_ENV`: development
  - `TZ`: America/Fortaleza
- **Volumes**:
  - `./frontend/src:/app/src` (hot-reload)
  - `./frontend/public:/app/public`
  - Config files mapped (vite.config.ts, tsconfig.json, tailwind.config.cjs, etc.)
  - Anonymous volume for node_modules (performance)
- **Depends**: kali_backend (service_healthy)

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Ports 5432, 8001, 5190 available

### Startup
```bash
./start.sh
```
This command:
- Builds containers (if needed)
- Starts all services in detached mode
- Waits for health checks
- Displays access URLs

### Access Points
- **Frontend**: http://localhost:5190
- **Backend API**: http://localhost:8001
- **API Documentation**: http://localhost:8001/docs (Swagger UI)

## 🔧 Development Workflow

### Hot-Reload
- **Backend**: Changes in `./backend/` are reflected immediately (volume mount)
- **Frontend**: Changes in `./frontend/src/` trigger Vite HMR

### Database Access
```bash
# Connect to PostgreSQL
docker exec -it kali-core-postgres psql -U kali -d kali_core
```

### Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f kali_backend
docker compose logs -f kali_frontend
docker compose logs -f kali_postgres
```

### Reset/Cleanup
```bash
./limpa.sh  # Stops and removes containers, volumes, and networks
```

### Testing
```bash
./test.sh  # Run comprehensive tests
```

## 📁 Project Structure

```
inventario-geral-remoto/
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main_fastapi.py    # FastAPI application entry point
│   └── data/              # Persistent data directory
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── src/               # React source code
│   ├── public/            # Static assets
│   └── vite.config.ts
├── docker-compose.yml
├── start.sh
├── limpa.sh
├── test.sh
├── install-ubuntu.sh
└── docs/
```

## 🔒 Security Considerations

### Network Isolation
- All services communicate via isolated bridge network (172.20.0.0/16)
- PostgreSQL port 5432 is exposed but should be firewalled in production
- Backend and frontend are isolated from host network

### Credentials
- Default credentials are for development only
- Change PostgreSQL password in production
- Use environment variables for sensitive data
- Never commit .env files (see .gitignore)

### Logging
- JSON-file driver with rotation (10MB max, 3 files)
- Logs contain security-relevant information
- Implement log aggregation in production

## 🎯 Core Functionality

### Target Management
- CRUD operations for security targets
- Target categorization and tagging
- Assessment tracking
- Status monitoring

### API Endpoints
- Base path: `/api`
- Health check: `/api/targets`
- Full documentation: `/docs` (Swagger UI)
- Alternative docs: `/redoc` (ReDoc)

## 🛠️ Maintenance

### Backup Database
```bash
docker exec kali-core-postgres pg_dump -U kali kali_core > backup.sql
```

### Restore Database
```bash
cat backup.sql | docker exec -i kali-core-postgres psql -U kali kali_core
```

### Update Dependencies
- **Backend**: Edit `backend/requirements.txt`, rebuild containers
- **Frontend**: Edit `frontend/package.json`, rebuild containers

## 📊 Monitoring

### Health Checks
- PostgreSQL: pg_isready every 10s
- Backend: curl /api/targets every 30s
- Frontend: No explicit healthcheck (depends on backend)

### Restart Policy
- All services: `unless-stopped`
- Auto-restart on failure
- Manual stop persists

## 🌐 Production Deployment

### Required Changes
1. Change default PostgreSQL credentials
2. Set `ENVIRONMENT=production`
3. Set `DEBUG=False`
4. Configure proper firewall rules
5. Use secrets management for sensitive data
6. Implement SSL/TLS for API
7. Set up log aggregation
8. Configure backup strategy
9. Use reverse proxy (nginx/traefik)
10. Remove internal port exposure (5432)

### Scaling
- Backend: Use Docker Swarm or Kubernetes for horizontal scaling
- Database: Consider managed PostgreSQL service (RDS, Cloud SQL)
- Frontend: Build static files, serve via CDN

## 🐛 Troubleshooting

### Common Issues
- **Port conflicts**: Check if ports 5432, 8001, 5190 are in use
- **Database connection**: Verify kali_postgres is healthy
- **Frontend API errors**: Check VITE_API_URL environment variable
- **Volume permissions**: Ensure backend/data is writable

### Debug Mode
- Backend: Set `DEBUG=True` in environment
- Frontend: Check browser console for errors
- Logs: Use `docker compose logs -f [service]`

## 📝 Development Notes

### Backend Development
- Python 3.11 required
- FastAPI with async support
- SQLAlchemy for ORM (likely)
- Pydantic for validation
- Uvicorn as ASGI server

### Frontend Development
- Node.js 18 required
- React with TypeScript
- Vite for build tooling
- TailwindCSS for styling
- ESLint for linting

### Git Workflow
- .gitignore configured for:
  - Python cache
  - Node modules
  - Environment files
  - IDE configs
  - Security tool logs (nmap, ffuf)

## 🔗 Integration Points

### Security Tools
- Nmap results: `nmap_results.*` (gitignored)
- FFUF output: `ffuf_out.*` (gitignored)
- Custom tool integration via backend API

### External Services
- Can integrate with:
  - Vulnerability scanners
  - SIEM systems
  - Ticketing systems
  - Reporting tools

## 📞 Support

For issues or questions:
1. Check logs: `docker compose logs -f`
2. Verify health: `docker compose ps`
3. Run tests: `./test.sh`
4. Reset environment: `./limpa.sh` then `./start.sh`

---

**Version**: 3.0  
**Status**: Production Ready  
**Last Updated**: 2026-05-31  
**Maintainer**: Security Operations Team
