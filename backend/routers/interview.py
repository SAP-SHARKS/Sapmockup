from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from backend.claude_client import interview_turn

router = APIRouter()


class Message(BaseModel):
    role: str   # "user" | "assistant"
    content: str


class InterviewRequest(BaseModel):
    project_id: str
    message: str
    history: list[Message] = []


@router.post("/message")
async def send_message(req: InterviewRequest):
    try:
        history = [{"role": m.role, "content": m.content} for m in req.history]
        result = await interview_turn(history, req.message)
        return {"data": result, "error": None}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
