from typing import Dict, Any
import time
import logging
import json

from app.services.ollama_client import OllamaClient

logger = logging.getLogger(__name__)


class FraudAgent:
    """Calculates fraud risk score and flags for a claim."""

    def __init__(self, ollama: OllamaClient):
        self.ollama = ollama

    SYSTEM_PROMPT = """You are a fraud detection specialist.

Given the extracted claim, coverage result, and historical claim context, calculate:

- risk_score (integer 0-100, where 100 is highest fraud risk)
- flags (array of strings, e.g., ["high_amount", "recent_policy", "round_number_claim"])
- reasoning (string, 2-3 sentences)

Rules:
- Flag claims > $10,000 as "high_amount".
- Flag policies issued < 30 days before loss as "recent_policy".
- Flag claimed amounts ending in ",000" as "round_number_claim".
- Output valid JSON only, no markdown fences.
"""

    async def run(self, extracted: Dict[str, Any], coverage: Dict[str, Any]) -> Dict[str, Any]:
        start = time.time()
        prompt = f"""{self.SYSTEM_PROMPT}

Extracted claim:
{extracted}

Coverage decision:
{coverage}

Output:"""

        response = await self.ollama.generate(prompt, format="json")
        duration_ms = int((time.time() - start) * 1000)

        try:
            fraud = json.loads(response)
        except json.JSONDecodeError:
            logger.warning("Fraud returned non-JSON: %s", response[:200])
            fraud = {"risk_score": 50, "flags": [], "reasoning": "Parse error", "confidence": 0.0}

        return {
            "agent": "fraud",
            "input": {"extracted": extracted, "coverage": coverage},
            "output": fraud,
            "duration_ms": duration_ms,
            "status": "completed",
        }