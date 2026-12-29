# Architecture

## System Overview

The AI Claims Intelligence Platform is a full-stack, event-driven application that processes insurance claims through a multi-agent Gen AI workflow. It demonstrates the integration of:

- **Java Spring Boot** for enterprise-grade backend services (claims lifecycle, approvals, audit trails)
- **Python FastAPI + LangGraph** for agentic AI orchestration (extraction, coverage, fraud, drafting)
- **Ollama** for local LLM inference (privacy-friendly, no API keys required)
- **PostgreSQL** for relational data (claims, agent traces, approvals)
- **Redis** for agent state and idempotency
- **React** for the adjuster operations console

## Component Diagram

```mermaid
graph TD
    User[Adjuster User] -->|HTTP| Frontend[React Frontend]
    Frontend -->|REST API| Backend[Spring Boot Backend]
    Backend -->|REST| AIService[Python AI Service]
    Backend -->|JDBC| Postgres[(PostgreSQL)]
    Backend -->|Redis| Redis[(Redis)]
    AIService -->|Ollama API| Ollama[(Ollama LLM)]
    AIService -->|Chroma API| Chroma[(Chroma Vector DB)]
    AIService -->|Read-only SQL| Postgres
```

## Data Flow

1. **Claim Intake** — Adjuster uploads a claim document (PDF) via the frontend. Java backend stores the claim, creates an `AgentTrace` record, and publishes an async event.
2. **Agent Orchestration** — Java backend calls the Python AI service to start a LangGraph run. The graph executes sequentially:
   - **Extractor** parses the document and extracts claim fields.
   - **Coverage** runs RAG over policy documents to determine coverage.
   - **Fraud** calculates a risk score using rules and external context.
   - **Draft** generates a settlement letter.
3. **Human-in-the-Loop** — After drafting, the claim status becomes `PENDING_REVIEW`. The adjuster reviews the agent trace and approves or rejects via the frontend.
4. **Persistence** — All agent inputs/outputs, durations, and human decisions are written to PostgreSQL for auditability.

## Security & Data Considerations

- All currency fields use `BigDecimal` (Java) and `Decimal` / `float` with care (Python) — never `double` for money.
- Optimistic locking via ETag/If-Match on claim updates to prevent lost updates.
- No PII is sent to external LLM providers; Ollama runs locally.
- Agent traces are immutable audit logs.

## Deployment

Local: `docker compose up --build`

Cloud targets: Render, Railway, Fly.io, or AWS ECS/Fargate. Each service is independently deployable via its own Dockerfile.