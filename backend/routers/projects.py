from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import json, uuid, time

router = APIRouter()

# In-memory store for Phase 1 (replace with SQLAlchemy in Phase 5)
_projects: dict[str, dict] = {}


class CreateProject(BaseModel):
    title: str
    ui_version: str    # classic | fiori3 | horizon
    floorplan: str


class UpdateProject(BaseModel):
    canvas_state: Optional[dict] = None
    spec_json: Optional[dict] = None
    title: Optional[str] = None
    thumbnail: Optional[str] = None


@router.get("")
async def list_projects():
    projects = sorted(_projects.values(), key=lambda p: p["updated_at"], reverse=True)
    # Return without full canvas_state for list view
    slim = [{k: v for k, v in p.items() if k != "canvas_state"} for p in projects]
    return {"data": slim, "error": None}


@router.post("")
async def create_project(body: CreateProject):
    pid = f"proj_{uuid.uuid4().hex[:8]}"
    now = time.time()
    project = {
        "id": pid,
        "title": body.title,
        "ui_version": body.ui_version,
        "floorplan": body.floorplan,
        "canvas_state": None,
        "spec_json": None,
        "thumbnail": None,
        "created_at": now,
        "updated_at": now,
        "component_count": 0,
    }
    _projects[pid] = project
    return {"data": project, "error": None}


@router.get("/{project_id}")
async def get_project(project_id: str):
    p = _projects.get(project_id)
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"data": p, "error": None}


@router.put("/{project_id}")
async def update_project(project_id: str, body: UpdateProject):
    p = _projects.get(project_id)
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    if body.canvas_state is not None:
        p["canvas_state"] = body.canvas_state
        p["component_count"] = len(body.canvas_state.get("components", []))
    if body.spec_json is not None:
        p["spec_json"] = body.spec_json
    if body.title is not None:
        p["title"] = body.title
    if body.thumbnail is not None:
        p["thumbnail"] = body.thumbnail
    p["updated_at"] = time.time()
    return {"data": {"updated_at": p["updated_at"]}, "error": None}


@router.delete("/{project_id}")
async def delete_project(project_id: str):
    if project_id not in _projects:
        raise HTTPException(status_code=404, detail="Project not found")
    del _projects[project_id]
    return {"data": {"deleted": True}, "error": None}


@router.post("/{project_id}/duplicate")
async def duplicate_project(project_id: str):
    p = _projects.get(project_id)
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    new_id = f"proj_{uuid.uuid4().hex[:8]}"
    now = time.time()
    copy = {**p, "id": new_id, "title": f"{p['title']} (copy)",
            "created_at": now, "updated_at": now}
    _projects[new_id] = copy
    return {"data": copy, "error": None}
