from pydantic import BaseModel, Field
from typing import Dict, Any, Optional, List


class AgentRunRequest(BaseModel):
    claimId: str = Field(..., description="UUID of the claim to process")
    claimantName: Optional[str] = None
    lossType: Optional[str] = None
    lossDate: Optional[str] = None
    claimedAmount: Optional[float] = None
    policyNumber: Optional[str] = None
    documentUrl: Optional[str] = None


class AgentRunResponse(BaseModel):
    runId: str
    status: str


class AgentRunResult(BaseModel):
    runId: str
    extracted: Optional[Dict[str, Any]] = None
    coverage: Optional[Dict[str, Any]] = None
    fraud: Optional[Dict[str, Any]] = None
    draft: Optional[Dict[str, Any]] = None
    trace: List[Dict[str, Any]] = []


class TraceEntry(BaseModel):
    agent: str
    timestamp: float
    duration_ms: int
    status: str