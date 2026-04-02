"""
ABAP Code Generation Router
Wires together the abap_router (standards injection) with the Claude API.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from anthropic import Anthropic
import os

from backend.abap_router import (
    build_abap_system_prompt,
    build_abap_generation_prompt,
    check_generated_code,
)

router = APIRouter()
client = Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
MODEL  = "claude-sonnet-4-5"


class ABAPRequest(BaseModel):
    spec_json:    dict
    example_code: Optional[str] = None    # from ABAP_EXAMPLES/ folder


class ABAPResponse(BaseModel):
    code:            str
    quality_issues:  list[str]
    developer_notes: str
    sap_version:     str


@router.post("/generate", response_model=dict)
async def generate_abap(req: ABAPRequest):
    """
    Generate ABAP code for a given spec.
    Automatically picks ECC or S/4HANA standards based on spec.sap_version.
    """
    spec     = req.spec_json
    sap_ver  = spec.get("sap_version", "ecc")

    # Build prompts
    system_prompt = build_abap_system_prompt(sap_ver)
    user_prompt   = build_abap_generation_prompt(spec, req.example_code)

    try:
        response = client.messages.create(
            model=MODEL,
            max_tokens=8000,        # ABAP programs can be long
            system=system_prompt,
            messages=[{"role": "user", "content": user_prompt}],
        )
        raw_code = response.content[0].text

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Claude API error: {e}")

    # Extract ABAP block if wrapped in markdown fences
    code = _extract_abap_block(raw_code)

    # Extract developer notes section
    dev_notes = _extract_developer_notes(raw_code)

    # Static quality checks
    issues = check_generated_code(code, sap_ver)

    return {
        "data": {
            "code":            code,
            "quality_issues":  issues,
            "developer_notes": dev_notes,
            "sap_version":     sap_ver,
            "has_issues":      len(issues) > 0,
        },
        "error": None,
    }


@router.post("/check", response_model=dict)
async def check_abap(req: dict):
    """
    Run static checks on existing ABAP code.
    Useful when user pastes their own code for review.
    """
    code       = req.get("code", "")
    sap_ver    = req.get("sap_version", "ecc")
    issues     = check_generated_code(code, sap_ver)

    return {
        "data": {
            "issues":     issues,
            "has_issues": len(issues) > 0,
            "passed":     len(issues) == 0,
        },
        "error": None,
    }


def _extract_abap_block(text: str) -> str:
    """Extract ABAP code from markdown fences if present."""
    import re
    # Try ```abap ... ``` first
    match = re.search(r"```abap\s*\n(.*?)```", text, re.DOTALL | re.IGNORECASE)
    if match:
        return match.group(1).strip()
    # Try ``` ... ``` (untyped fence)
    match = re.search(r"```\s*\n(.*?)```", text, re.DOTALL)
    if match:
        return match.group(1).strip()
    # No fences — return as-is (Claude sometimes writes raw ABAP)
    return text.strip()


def _extract_developer_notes(text: str) -> str:
    """Extract the DEVELOPER NOTES section from the generated output."""
    import re
    match = re.search(
        r"\*[&\-]+\s*DEVELOPER NOTES\s*\*[&\-]+\s*(.*?)(?:\*[&\-]+|$)",
        text,
        re.DOTALL | re.IGNORECASE,
    )
    if match:
        return match.group(1).strip()

    # Also check for it after the code block
    lines = text.split("\n")
    in_notes = False
    notes_lines = []
    for line in lines:
        if "DEVELOPER NOTES" in line.upper():
            in_notes = True
            continue
        if in_notes:
            notes_lines.append(line)

    return "\n".join(notes_lines).strip() if notes_lines else ""
