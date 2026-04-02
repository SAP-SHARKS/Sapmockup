from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from backend.routers import projects, interview, spec

app = FastAPI(title="SpecForge API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects.router, prefix="/projects", tags=["projects"])
app.include_router(interview.router, prefix="/interview", tags=["interview"])
app.include_router(spec.router, prefix="/spec", tags=["spec"])


@app.get("/health")
async def health():
    return {"data": {"status": "ok", "version": "0.1.0"}, "error": None}
