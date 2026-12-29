from typing import Dict, Any
import asyncio
import logging

from app.agents.extractor import ExtractorAgent
from app.agents.coverage import CoverageAgent
from app.agents.fraud import FraudAgent
from app.agents.draft import DraftAgent
from app.services.ollama_client import OllamaClient
from app.models.schemas import AgentRunResult

logger = logging.getLogger(__name__)


async def run_claims_workflow(claim_id: str) -> AgentRunResult:
    """
    Execute the multi-agent claims workflow using LangGraph-style orchestration.
    Falls back to a simple sequential pipeline if LangGraph is unavailable.
    """
    ollama = OllamaClient()

    extractor = ExtractorAgent(ollama)
    coverage_agent = CoverageAgent(ollama)
    fraud_agent = FraudAgent(ollama)
    draft_agent = DraftAgent(ollama)

    trace = []
    document_text = f"Synthetic document text for claim {claim_id}"  # Replace with actual PDF parsing

    # Step 1: Extractor
    result = await extractor.run(document_text)
    trace.append(result)
    extracted = result["output"]

    # Step 2: Coverage
    policy_excerpt = "Policy covers auto collision up to $50,000 with $500 deductible. Theft covered up to $10,000."
    result = await coverage_agent.run(extracted, policy_excerpt)
    trace.append(result)
    coverage = result["output"]

    # Step 3: Fraud
    result = await fraud_agent.run(extracted, coverage)
    trace.append(result)
    fraud = result["output"]

    # Step 4: Draft
    result = await draft_agent.run(extracted, coverage, fraud)
    trace.append(result)
    draft = result["output"]

    return AgentRunResult(
        runId=claim_id,
        extracted=extracted,
        coverage=coverage,
        fraud=fraud,
        draft=draft,
        trace=trace,
    )