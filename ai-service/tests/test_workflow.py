"""Tests for the claims AI workflow."""

import pytest
from unittest.mock import AsyncMock, MagicMock

from app.graph.workflow import run_claims_workflow


@pytest.mark.asyncio
async def test_run_claims_workflow_returns_result():
    """Workflow should return an AgentRunResult with all agent outputs."""
    claim_id = "00000000-0000-0000-0000-000000000001"

    result = await run_claims_workflow(claim_id)

    assert result.runId == claim_id
    assert result.extracted is not None
    assert result.coverage is not None
    assert result.fraud is not None
    assert result.draft is not None
    assert len(result.trace) == 4  # extractor, coverage, fraud, draft


@pytest.mark.asyncio
async def test_workflow_trace_contains_all_agents():
    """Each agent should appear exactly once in the trace."""
    result = await run_claims_workflow("test-claim")

    agent_names = [entry["agent"] for entry in result.trace]
    assert agent_names == ["extractor", "coverage", "fraud", "draft"]