# AI Service — Python FastAPI + LangGraph

Multi-agent AI service for the AI Claims Intelligence Platform.

## Agents

| Agent | Role |
|-------|------|
| Extractor | Parses claim documents, extracts structured entities |
| Coverage | Checks policy coverage via RAG |
| Fraud | Risk scoring and anomaly detection |
| Draft | Generates settlement letter |

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/ai/run` | Start multi-agent run for a claim |
| GET | `/ai/run/{run_id}/status` | Get run status |
| GET | `/ai/run/{run_id}/result` | Get run result |
| GET | `/health` | Health check |

## Local Run

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Requires Ollama running at `http://localhost:11434` with `llama3.2` pulled:

```bash
ollama pull llama3.2
# or: ollama pull gemma4e2b
```