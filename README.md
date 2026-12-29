# AI Claims Intelligence Platform

[![Java CI](https://github.com/GC204/ai-claims-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/GC204/ai-claims-platform/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit-blue)](https://your-demo-link.com)

Enterprise-grade insurance claims processing with a multi-agent Gen AI workflow.

Built with **Spring Boot 3**, **FastAPI**, **LangGraph**, **Ollama**, **PostgreSQL**, **Redis**, and **React**.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   React Frontend (Port 3000)                │
│  Dashboard | Claim Upload | Agent Trace | Approve / Reject  │
└───────────────────────┬─────────────────────────────────────┘
                        │ REST
┌───────────────────────▼─────────────────────────────────────┐
│             Java Spring Boot Backend (Port 8080)            │
│  Claims lifecycle | PostgreSQL | Redis | Async orchestration │
└───────────────────────┬─────────────────────────────────────┘
                        │ REST (internal)
┌───────────────────────▼─────────────────────────────────────┐
│              Python AI Service (FastAPI, Port 8000)         │
│  LangGraph multi-agent: Extractor → Coverage → Fraud → Draft│
│  Ollama (local LLMs) | ChromaDB (RAG) | Human-in-the-loop   │
└───────────────────────┬─────────────────────────────────────┘
                        │
              ┌─────────┴─────────┐
              ▼                   ▼
        Ollama Runtime        Vector Database
```

## 🤖 Agentic Workflow

| Agent | Role | Tools |
|-------|------|-------|
| **Extractor** | Parse claim documents, extract structured entities | PDF parser |
| **Coverage** | Check policy coverage via RAG over policy docs | Vector search |
| **Fraud** | Risk scoring & anomaly detection | Calculator, SQL, Web search |
| **Draft** | Generate adjuster-facing settlement letter | LLM |

Flow: `START → Extractor → Coverage → Fraud → Draft → Human Review → END`

## 🚀 Quick Start

```bash
# Clone
git clone https://github.com/GC204/ai-claims-platform.git
cd ai-claims-platform

# Copy environment variables
cp .env.example .env

# Start all services
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | `http://localhost:3000` |
| Java Backend API | `http://localhost:8080` |
| AI Service API | `http://localhost:8000` (docs at `/docs`) |
| Ollama | `http://localhost:11434` |

## 📊 Tech Stack

- **Backend:** Java 17, Spring Boot 3, Spring Data JPA, PostgreSQL, Redis, OpenAPI 3
- **AI:** Python 3.11, FastAPI, LangGraph, Ollama (llama3.2 / gemma4e2b), ChromaDB, Pydantic
- **Frontend:** React 18, Vite, Tailwind CSS, Axios
- **DevOps:** Docker, Docker Compose, GitHub Actions CI/CD

## 🧪 Testing

- Java: JUnit 5 + Testcontainers
- Python: pytest
- Frontend: Vitest + React Testing Library

## 📄 License

MIT