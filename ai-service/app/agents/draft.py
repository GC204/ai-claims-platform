from typing import Dict, Any
import time
import logging
import json

from app.services.ollama_client import OllamaClient

logger = logging.getLogger(__name__)


class DraftAgent:
    """Generates adjuster-facing settlement letter."""

    def __init__(self, ollama: OllamaClient):
        self.ollama = ollama

    SYSTEM_PROMPT = """You are an insurance claims adjuster assistant.

Given the extracted facts, coverage decision, and fraud assessment, draft a settlement letter to the claimant.

Output:
- letter_text (string)
- recommended_settlement_amount (number or null)
- next_steps (string)

Rules:
- Professional, empathetic tone.
- If not covered, explain the exclusion clearly.
- If covered, state the recommended settlement after deductible.
- Output valid JSON only, no markdown fences.
"""

    async def run(self, extracted: Dict[str, Any], coverage: Dict[str, Any], fraud: Dict[str, Any]) -> Dict[str, Any]:
        start = time.time()
        prompt = f"""{self.SYSTEM_PROMPT}

Extracted facts:
{extracted}

Coverage decision:
{coverage}

Fraud assessment:
{fraud}

Output:"""

        response = await self.ollama.generate(prompt, format="json")
        duration_ms = int((time.time() - start) * 1000)

        try:
            draft = json.loads(response)
        except json.JSONDecodeError:
            logger.warning("Draft returned non-JSON: %s", response[:200])
            draft = {"letter_text": response, "recommended_settlement_amount": None, "next_steps": "Review manually"}

        return {
            "agent": "draft",
            "input": {"extracted": extracted, "coverage": coverage, "fraud": fraud},
            "output": draft,
            "duration_ms": duration_ms,
            "status": "completed",
        }