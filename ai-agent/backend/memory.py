import json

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
        print(f"❌ Error loading synthetic data: {e}")