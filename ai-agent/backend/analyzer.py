import os
import json
from anthropic import Anthropic
from dotenv import load_dotenv

load_dotenv()

client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

def _ask(system: str, user: str) -> dict:
    """Call Claude and parse JSON response."""
    response = client.messages.create(
        model="claude-opus-4-5",
        max_tokens=1024,
        system=system,
        messages=[{"role": "user", "content": user}]
    )
    raw = response.content[0].text.strip()
    # Strip markdown fences if present
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    try:
        return json.loads(raw.strip())
    except json.JSONDecodeError:
        return {"raw": raw}


def analyze_debrief(client_id: str, company: str,
                    debrief_text: str, meeting_number: int) -> dict:
    system = """You are NEXUS, an elite deal intelligence AI.
Extract structured sales intelligence from a raw meeting debrief.
Return ONLY valid JSON with these exact keys:
{
  "requirements_mentioned": [],
  "blockers": [],
  "competitors_mentioned": [],
  "promises_made": [],
  "promises_fulfilled": false,
  "budget_signals": [],
  "stakeholders_identified": [],
  "deal_stage": "discovery|evaluation|proposal|negotiation|closing",
  "health_score": 0-100,
  "summary": "2-sentence summary",
  "next_action": "single most important next step"
}"""
    user = (
        f"Company: {company}\n"
        f"Meeting: #{meeting_number}\n\n"
        f"Debrief notes:\n{debrief_text}"
    )
    return _ask(system, user)


def generate_brief(client_id: str, memories: list) -> dict:
    system = """You are NEXUS. Generate a deal intelligence brief from all meeting history.
Return ONLY valid JSON with these exact keys:
{
  "open_requirements": [],
  "decision_blockers": [],
  "competitors_in_play": [],
  "key_stakeholders": [],
  "open_promises": [],
  "recommended_focus": [],
  "budget_status": "string describing budget situation"
}"""
    user = (
        f"Client ID: {client_id}\n"
        f"All meeting history:\n{json.dumps(memories, indent=2)}"
    )
    return _ask(system, user)


def analyze_patterns(all_memories: list) -> dict:
    system = """You are NEXUS. Analyze cross-deal patterns across multiple clients.
Return ONLY valid JSON with these exact keys:
{
  "blocker_patterns": [],
  "closing_patterns": [],
  "competitor_patterns": [],
  "recommended_actions": []
}
Each array max 3 short, specific items."""
    user = f"All deal data:\n{json.dumps(all_memories, indent=2)}"
    return _ask(system, user)


def answer_bridge(question: str, all_memories: list) -> dict:
    system = """You are NEXUS with memory of all sales interactions.
Answer cross-deal questions with specific intelligence.
Return ONLY valid JSON with these exact keys:
{
  "pattern_found": "string",
  "root_cause": "string",
  "specific_deals": [],
  "recommended_actions": []
}"""
    user = (
        f"All deal memory:\n{json.dumps(all_memories, indent=2)}\n\n"
        f"Question: {question}"
    )
    return _ask(system, user)