# Backend — AI Claims Platform

Spring Boot 3 backend for the AI Claims Intelligence Platform.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/claims` | List claims (optional `?status=` filter) |
| POST | `/api/claims` | Create a new claim |
| GET | `/api/claims/{claimId}` | Get claim details |
| POST | `/api/claims/{claimId}/agent-runs` | Trigger multi-agent AI run |
| POST | `/api/approvals` | Record human approve/reject decision |
| GET | `/api/agent-runs/{runId}/status` | Agent run status |
| GET | `/api/agent-runs/{runId}/result` | Agent run result |

## Local Run

```bash
./mvnw spring-boot:run
```

Requires PostgreSQL and Redis running (see root `docker-compose.yml`).

OpenAPI docs: `http://localhost:8080/swagger-ui/index.html`