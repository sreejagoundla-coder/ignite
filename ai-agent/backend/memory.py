'''import json

# In-memory store (replace with Hindsight API calls if available)
_store: dict[str, list] = {}

def store_memory(client_id: str, data: dict):
    if client_id not in _store:
        _store[client_id] = []
    _store[client_id].append(data)

def fetch_client_memories(client_id: str) -> list:
    return _store.get(client_id, [])

def fetch_all_memories() -> list:
    all_items = []
    for items in _store.values():
        all_items.extend(items)
    return all_items

def load_synthetic_data():
    try:
        with open("data/synthetic_data.json", "r") as f:
            data = json.load(f)

        for client in data["clients"]:
            client_id = client["id"]
            for interaction in client["interactions"]:
                record = {
                    "client_id": client_id,
                    "company":     client["company"],
                    "contact":     client["contact"],
                    "designation": client["designation"],
                    **interaction
                }
                store_memory(client_id, record)

        print(f"✅ Loaded {len(data['clients'])} clients from synthetic_data.json")

    except FileNotFoundError:
        print("⚠️  data/synthetic_data.json not found — starting with empty memory")
    except Exception as e:
        print(f"❌ Error loading synthetic data: {e}")'''

import sqlite3
import json
import os
from datetime import datetime

DB_PATH = os.getenv("DATABASE_URL", "./nexus.db")


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create all tables if they don't exist."""
    conn = get_conn()
    cur = conn.cursor()

    cur.executescript("""
        CREATE TABLE IF NOT EXISTS clients (
            id          TEXT PRIMARY KEY,
            company     TEXT NOT NULL,
            contact     TEXT,
            designation TEXT,
            created_at  TEXT DEFAULT (datetime('now')),
            updated_at  TEXT DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS interactions (
            id                      INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id               TEXT NOT NULL,
            meeting                 INTEGER NOT NULL,
            date                    TEXT,
            deal_stage              TEXT,
            health_score            INTEGER,
            requirements_mentioned  TEXT,   -- JSON array
            blockers                TEXT,   -- JSON array
            competitors_mentioned   TEXT,   -- JSON array
            promises_made           TEXT,   -- JSON array
            promises_fulfilled      INTEGER DEFAULT 0,
            budget_signals          TEXT,   -- JSON array
            stakeholders_identified TEXT,   -- JSON array
            summary                 TEXT,
            next_action             TEXT,
            raw_debrief             TEXT,
            created_at              TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (client_id) REFERENCES clients(id)
        );

        CREATE TABLE IF NOT EXISTS pattern_cache (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            cache_key  TEXT UNIQUE,
            data       TEXT,   -- JSON
            created_at TEXT DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS bridge_history (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            question   TEXT,
            answer     TEXT,   -- JSON
            created_at TEXT DEFAULT (datetime('now'))
        );
    """)

    conn.commit()
    conn.close()
    print("✅ Database initialized")


# ── CLIENT CRUD ──────────────────────────────────────────────────────────────

def upsert_client(client_id: str, company: str,
                  contact: str, designation: str):
    conn = get_conn()
    conn.execute("""
        INSERT INTO clients (id, company, contact, designation, updated_at)
        VALUES (?, ?, ?, ?, datetime('now'))
        ON CONFLICT(id) DO UPDATE SET
            company     = excluded.company,
            contact     = excluded.contact,
            designation = excluded.designation,
            updated_at  = datetime('now')
    """, (client_id, company, contact, designation))
    conn.commit()
    conn.close()


def get_all_clients() -> list:
    conn = get_conn()
    rows = conn.execute("SELECT * FROM clients ORDER BY updated_at DESC").fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_client(client_id: str) -> dict | None:
    conn = get_conn()
    row = conn.execute(
        "SELECT * FROM clients WHERE id = ?", (client_id,)
    ).fetchone()
    conn.close()
    return dict(row) if row else None


# ── INTERACTION CRUD ─────────────────────────────────────────────────────────

def insert_interaction(client_id: str, data: dict, raw_debrief: str = "") -> int:
    conn = get_conn()
    cur = conn.execute("""
        INSERT INTO interactions (
            client_id, meeting, date, deal_stage, health_score,
            requirements_mentioned, blockers, competitors_mentioned,
            promises_made, promises_fulfilled, budget_signals,
            stakeholders_identified, summary, next_action, raw_debrief
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    """, (
        client_id,
        data.get("meeting", 0),
        data.get("date", datetime.now().strftime("%Y-%m-%d")),
        data.get("deal_stage", "discovery"),
        data.get("health_score", 50),
        json.dumps(data.get("requirements_mentioned", [])),
        json.dumps(data.get("blockers", [])),
        json.dumps(data.get("competitors_mentioned", [])),
        json.dumps(data.get("promises_made", [])),
        1 if data.get("promises_fulfilled") else 0,
        json.dumps(data.get("budget_signals", [])),
        json.dumps(data.get("stakeholders_identified", [])),
        data.get("summary", ""),
        data.get("next_action", ""),
        raw_debrief,
    ))
    row_id = cur.lastrowid
    conn.commit()
    conn.close()
    return row_id


def get_client_interactions(client_id: str) -> list:
    conn = get_conn()
    rows = conn.execute("""
        SELECT * FROM interactions
        WHERE client_id = ?
        ORDER BY meeting ASC
    """, (client_id,)).fetchall()
    conn.close()
    return [_parse_interaction(dict(r)) for r in rows]


def get_all_interactions() -> list:
    conn = get_conn()
    rows = conn.execute("""
        SELECT i.*, c.company, c.contact, c.designation
        FROM interactions i
        JOIN clients c ON i.client_id = c.id
        ORDER BY i.client_id, i.meeting ASC
    """).fetchall()
    conn.close()
    return [_parse_interaction(dict(r)) for r in rows]


def _parse_interaction(row: dict) -> dict:
    """Deserialize JSON columns back to lists."""
    for col in ["requirements_mentioned", "blockers", "competitors_mentioned",
                "promises_made", "budget_signals", "stakeholders_identified"]:
        if isinstance(row.get(col), str):
            try:
                row[col] = json.loads(row[col])
            except Exception:
                row[col] = []
    row["promises_fulfilled"] = bool(row.get("promises_fulfilled", 0))
    return row


# ── PATTERN CACHE ────────────────────────────────────────────────────────────

def cache_patterns(key: str, data: dict):
    conn = get_conn()
    conn.execute("""
        INSERT INTO pattern_cache (cache_key, data, created_at)
        VALUES (?, ?, datetime('now'))
        ON CONFLICT(cache_key) DO UPDATE SET
            data = excluded.data,
            created_at = datetime('now')
    """, (key, json.dumps(data)))
    conn.commit()
    conn.close()


def get_cached_patterns(key: str) -> dict | None:
    conn = get_conn()
    row = conn.execute(
        "SELECT data FROM pattern_cache WHERE cache_key = ?", (key,)
    ).fetchone()
    conn.close()
    if row:
        try:
            return json.loads(row["data"])
        except Exception:
            return None
    return None


# ── BRIDGE HISTORY ───────────────────────────────────────────────────────────

def save_bridge_query(question: str, answer: dict):
    conn = get_conn()
    conn.execute(
        "INSERT INTO bridge_history (question, answer) VALUES (?, ?)",
        (question, json.dumps(answer))
    )
    conn.commit()
    conn.close()


def get_bridge_history(limit: int = 20) -> list:
    conn = get_conn()
    rows = conn.execute("""
        SELECT * FROM bridge_history
        ORDER BY created_at DESC LIMIT ?
    """, (limit,)).fetchall()
    conn.close()
    result = []
    for r in rows:
        d = dict(r)
        try:
            d["answer"] = json.loads(d["answer"])
        except Exception:
            pass
        result.append(d)
    return result