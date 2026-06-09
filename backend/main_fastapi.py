from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os

app = FastAPI(title="KALI-CORE API", version="3.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class Target(BaseModel):
    id: Optional[int] = None
    name: str
    ip_address: str
    status: str = "pending"  # pending, investigating, containing, contained, resolved
    priority: str = "medium"  # low, medium, high, critical
    attack_type: Optional[str] = None  # ddos, malware, phishing, intrusion, etc
    description: Optional[str] = None
    containment_actions: Optional[List[str]] = []

# In-memory storage (replace with PostgreSQL in production)
targets_db: List[Target] = []

@app.get("/")
async def root():
    return {"message": "KALI-CORE V3.0 API", "status": "operational"}

@app.get("/api/targets")
async def get_targets():
    return {"targets": targets_db, "count": len(targets_db)}

@app.get("/api/targets/critical")
async def get_critical_targets():
    critical = [t for t in targets_db if t.priority in ["high", "critical"]]
    return {"targets": critical, "count": len(critical)}

@app.get("/api/targets/priority/{priority}")
async def get_targets_by_priority(priority: str):
    filtered = [t for t in targets_db if t.priority == priority]
    return {"targets": filtered, "count": len(filtered)}

@app.post("/api/targets")
async def create_target(target: Target):
    target.id = len(targets_db) + 1
    targets_db.append(target)
    return target

@app.get("/api/targets/{target_id}")
async def get_target(target_id: int):
    for target in targets_db:
        if target.id == target_id:
            return target
    raise HTTPException(status_code=404, detail="Target not found")

@app.delete("/api/targets/{target_id}")
async def delete_target(target_id: int):
    for i, target in enumerate(targets_db):
        if target.id == target_id:
            targets_db.pop(i)
            return {"message": "Target deleted"}
    raise HTTPException(status_code=404, detail="Target not found")

@app.put("/api/targets/{target_id}/status")
async def update_target_status(target_id: int, status: str):
    for target in targets_db:
        if target.id == target_id:
            target.status = status
            return {"message": "Status updated", "target": target}
    raise HTTPException(status_code=404, detail="Target not found")

@app.post("/api/targets/{target_id}/containment-action")
async def add_containment_action(target_id: int, action: str):
    for target in targets_db:
        if target.id == target_id:
            if target.containment_actions is None:
                target.containment_actions = []
            target.containment_actions.append(action)
            return {"message": "Containment action added", "target": target}
    raise HTTPException(status_code=404, detail="Target not found")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "kali-backend"}
