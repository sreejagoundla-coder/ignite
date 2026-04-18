from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from analyzer import analyze_debrief, analyze_patterns, generate_brief, answer_bridge
from memory import store_memory, fetch_client_memories, fetch_all_memories, load_synthetic_data
import json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load synthetic data on startup ──────────────────────────────────────────
@app.on_event("startup")
def startup():
    load_synthetic_data()

# ── Models ──────────────────────────────────────────────────────────────────
class DebriefRequest(BaseModel):
    client_id: str
    company: str
    debrief_text: str
    meeting_number: int

class BridgeRequest(BaseModel):
    question: str

# ── Routes ──────────────────────────────────────────────────────────────────

@app.get("/clients")
def get_clients():
    """Return all clients with summary stats for the dashboard."""
    all_memories = fetch_all_memories()

    clients_map = {}
    for mem in all_memories:
        cid = mem.get("client_id") or mem.get("id", "unknown")
        if cid not in clients_map:
            clients_map[cid] = {
                "id": cid,
                "company": mem.get("company", cid),
                "contact": mem.get("contact", "—"),
                "designation": mem.get("designation", "—"),
                "interactions": []
            }
        clients_map[cid]["interactions"].append(mem)

    result = []
    for cid, c in clients_map.items():
        interactions = sorted(c["interactions"], key=lambda x: x.get("meeting", 0))
        latest = interactions[-1] if interactions else {}
        health = latest.get("health_score", 50)
        blockers = latest.get("blockers", [])

        result.append({
            "id": cid,
            "company": c["company"],
            "contact": c["contact"],
            "designation": c["designation"],
            "deal_stage": latest.get("deal_stage", "discovery"),
            "health_score": health,
            "top_blocker": blockers[0] if blockers else "None",
            "color": "green" if health >= 75 else "yellow" if health >= 50 else "red",
        })

    return {"clients": result}


@app.get("/brief/{client_id}")
def get_brief(client_id: str):
    """Generate an AI brief for a specific client."""
    memories = fetch_client_memories(client_id)
    if not memories:
        return {"brief": {}, "memories": []}
    brief = generate_brief(client_id, memories)
    return {"brief": brief, "memories": memories}


@app.get("/patterns")
def get_patterns():
    """Detect cross-deal patterns across all clients."""
    all_memories = fetch_all_memories()
    patterns = analyze_patterns(all_memories)
    return {"patterns": patterns}


@app.post("/debrief")
def post_debrief(req: DebriefRequest):
    """Accept raw meeting notes, extract intelligence, store in memory."""
    extracted = analyze_debrief(
        client_id=req.client_id,
        company=req.company,
        debrief_text=req.debrief_text,
        meeting_number=req.meeting_number
    )
    # Store into in-memory store
    store_memory(req.client_id, {
        "client_id": req.client_id,
        "company": req.company,
        "meeting": req.meeting_number,
        **extracted
    })
    return {"extracted": extracted}


@app.post("/bridge")
def post_bridge(req: BridgeRequest):
    """Answer a cross-deal question using all stored memory."""
    all_memories = fetch_all_memories()
    answer = answer_bridge(req.question, all_memories)
    return {"answer": answer}