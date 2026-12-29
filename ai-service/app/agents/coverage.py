from typing import Dict, Any
import time
import logging
import json

from app.services.ollama_client import OllamaClient

logger = logging.getLogger(__name__)


class CoverageAgent:
    """Checks claim coverage against policy documents via RAG."""

    def __init__(self, ollama: OllamaClient):
        self.ollama = ollama

    SYSTEM_PROMPT = """You are an insurance coverage analyst.

Given the extracted claim facts and relevant policy document excerpts, determine:

- covered (boolean)
- coverage_limit (number or null)
- deductible (number or null)
- exclusion_reasons (array of strings)
- confidence (0.0 to 1.0)

Rules:
- Base your decision strictly on the provided policy excerpts.
- If coverage is ambiguous, set covered to false and explain why.
- Output valid JSON only, no markdown fences.
"""

    async def run(self, extracted: Dict[str, Any], policy_excerpt: str) -> Dict[str, Any]:
        start = time.time()
        prompt = f"""{self.SYSTEM_PROMPT}

Extracted claim facts:
{extracted}

Policy excerpts:
{policy_excerpt}

Output:"""

        response = await self.ollama.generate(prompt, format="json")
        duration_ms = int((time.time() - start) * 1000)

        try:
            coverage = json.loads(response)
        except json.JSONDecodeError:
            logger.warning("Coverage returned non-JSON: %s", response[:200])
            coverage = {"raw_response": response, "confidence": 0.0}

        return {
            "agent": "coverage",
            "input": {"extracted": extracted, "policy_excerpt": policy_excerpt[:200]},
            "output": coverage,
            "duration_ms": duration_ms,
            "status": "completed",
        }