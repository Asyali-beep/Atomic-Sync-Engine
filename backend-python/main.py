from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
import json
import os
import time

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_FILE = 'database.json'

if not os.path.exists(DB_FILE):
    with open(DB_FILE, 'w') as f:
        json.dump([], f)

class SyncItem(BaseModel):
    id: int
    action: str
    payload: Dict[str, Any]
    timestamp: int
    status: str

class SyncBatch(BaseModel):
    sync_batch: List[SyncItem]

@app.post("/sync")
def process_sync(batch: SyncBatch):
    with open(DB_FILE, 'r') as f:
        current_data = json.load(f)

    for item in batch.sync_batch:
        current_data.append({
            "id": item.id,
            "action": item.action,
            "payload": item.payload,
            "server_timestamp": int(time.time() * 1000)
        })

    with open(DB_FILE, 'w') as f:
        json.dump(current_data, f, indent=2)

    return {"status": "success", "processed": len(batch.sync_batch)}