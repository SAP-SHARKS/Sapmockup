from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any
from backend.claude_client import generate_fs, generate_ts

router = APIRouter()

class SpecRequest(BaseModel):
    spec_json: Dict[str, Any]

@router.post("/fs")
async def get_fs(req: SpecRequest):
    try:
        result = await generate_fs(req.spec_json)
        return {"data": result, "error": None}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/ts")
async def get_ts(req: SpecRequest):
    try:
        result = await generate_ts(req.spec_json)
        return {"data": result, "error": None}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
