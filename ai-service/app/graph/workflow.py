from typing import Dict, Any
import asyncio
import logging

from app.agents.extractor import ExtractorAgent
from app.agents.coverage import CoverageAgent
from app.agents.fraud import FraudAgent
from app.agents.draft import DraftAgent
from app.services.ollama_client import OllamaClient
from app.models.schemas import AgentRunRequest, AgentRunResult

logger = logging.getLogger(__name__)


async def run_claims_workflow(request: AgentRunRequest) -> AgentRunResult:
    """
    Execute the multi-agent claims workflow using LangGraph-style orchestration.
    Falls back to a simple sequential pipeline if LangGraph is unavailable.
    """
    ollama = OllamaClient()

    extractor = ExtractorAgent(ollama)
    coverage_agent = CoverageAgent(ollama)
    fraud_agent = FraudAgent(ollama)
    draft_agent = DraftAgent(ollama)

    claim_id = request.claimId
    trace = []

    # Build document text from actual claim data
    document_text = f"""
    Claim Number: {request.claimId}
    Claimant Name: {request.claimantName or 'Not provided'}
    Loss Type: {request.lossType or 'Not provided'}
    Loss Date: {request.lossDate or 'Not provided'}
    Claimed Amount: ${request.claimedAmount if request.claimedAmount is not None else 'Not provided'}
    Policy Number: {request.policyNumber or 'Not provided'}
    Document URL: {request.documentUrl or 'Not provided'}
    """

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