from typing import Dict, Any
import time
import logging
import json

from app.services.ollama_client import OllamaClient

logger = logging.getLogger(__name__)


class ExtractorAgent:
    """Extracts structured claim fields from documents."""

    def __init__(self, ollama: OllamaClient):
        self.ollama = ollama

    SYSTEM_PROMPT = """You are an insurance claims extraction specialist.

Given a claim document (PDF text), extract the following fields as JSON:

- claimant_name (string or null)
- loss_type (string: e.g., "auto_collision", "property_fire", "theft", "water_damage", or null)
- loss_date (ISO date string or null)
- claimed_amount (number or null)
- policy_number (string or null)
- description (string, 2-3 sentence summary)

Rules:
- If a field is not visible, set it to null.
- Do not hallucinate values.
- Include a confidence score (0.0 to 1.0) for the overall extraction.
- Output valid JSON only, no markdown fences.
"""

    async def run(self, document_text: str) -> Dict[str, Any]:
        start = time.time()
        prompt = f"{self.SYSTEM_PROMPT}\n\nDocument text:\n{document_text}\n\nOutput:"

        response = await self.ollama.generate(prompt, format="json")
        duration_ms = int((time.time() - start) * 1000)

        # Parse the JSON response
        try:
            extracted = json.loads(response)
        except json.JSONDecodeError:
            logger.warning("Extractor returned non-JSON: %s", response[:200])
            extracted = {"raw_response": response, "confidence": 0.0}

        return {
            "agent": "extractor",
            "input": {"document_length": len(document_text)},
            "output": extracted,
            "duration_ms": duration_ms,
            "status": "completed",
        }