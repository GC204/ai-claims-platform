from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, Optional
import uuid
import time
import logging
import asyncio
import os

import httpx

from app.graph.workflow import run_claims_workflow
from app.models.schemas import AgentRunRequest, AgentRunResponse, AgentRunResult

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Claims Intelligence Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory run store (replace with Redis/PostgreSQL in production)
run_store: Dict[str, Dict[str, Any]] = {}

BACKEND_URL = os.getenv("BACKEND_URL", "http://backend:8080")


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "ai-claims-ai-service"}


@app.post("/ai/run", response_model=AgentRunResponse)
async def start_agent_run(request: AgentRunRequest):
    run_id = str(uuid.uuid4())
    claim_id = request.claimId

    logger.info("Starting agent run %s for claim %s", run_id, claim_id)

    run_store[run_id] = {
        "claim_id": claim_id,
        "status": "RUNNING",
        "step": "extractor",
        "progress": 0,
        "result": None,
    }

    # Run workflow asynchronously in background
    asyncio.create_task(_execute_workflow(run_id, request))

    return AgentRunResponse(runId=run_id, status="STARTED")


@app.get("/ai/run/{run_id}/status")
async def get_run_status(run_id: str):
    if run_id not in run_store:
        raise HTTPException(status_code=404, detail="Run not found")
    run = run_store[run_id]
    return {
        "runId": run_id,
        "status": run["status"],
        "step": run["step"],
        "progress": run["progress"],
    }


@app.get("/ai/run/{run_id}/result", response_model=AgentRunResult)
async def get_run_result(run_id: str):
    if run_id not in run_store:
        raise HTTPException(status_code=404, detail="Run not found")
    run = run_store[run_id]
    if run["status"] != "COMPLETED":
        raise HTTPException(status_code=202, detail="Run not yet completed")
    return AgentRunResult(**run["result"])


async def _execute_workflow(run_id: str, request: AgentRunRequest):
    """Background task that runs the LangGraph workflow."""
    try:
        result = await run_claims_workflow(request)
        run_store[run_id]["status"] = "COMPLETED"
        run_store[run_id]["step"] = "complete"
        run_store[run_id]["progress"] = 100
        run_store[run_id]["result"] = result.model_dump()
        logger.info("Agent run %s completed for claim %s", run_id, request.claimId)

        # Callback to Java backend to update claim status to PENDING_REVIEW
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                await client.post(
                    f"{BACKEND_URL}/api/agent-runs/{run_id}/callback",
                    json={"claimId": request.claimId, "result": result.model_dump()},
                )
                logger.info("Callback sent to backend for run %s", run_id)
        except Exception as cb_exc:
            logger.warning("Callback to backend failed for run %s: %s", run_id, str(cb_exc))
    except Exception as e:
        logger.exception("Agent run %s failed: %s", run_id, str(e))
        run_store[run_id]["status"] = "FAILED"
        run_store[run_id]["step"] = "error"
        run_store[run_id]["progress"] = 0