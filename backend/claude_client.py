"""
Claude API client — all Anthropic calls go through here.
Never import anthropic directly in routers.
"""
import os
import json
from anthropic import Anthropic
from typing import Optional

client = Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
MODEL = "claude-3-5-sonnet-20240620"

INTERVIEW_SYSTEM_PROMPT = """You are an expert SAP functional consultant helping gather
requirements for a new SAP development. Your job is to ask structured questions and
extract a precise specification.

Ask ONE question at a time. Be concise. After each answer, acknowledge briefly then
ask the next most important question.

Track these required fields — do not proceed to spec generation until all are known:
- development_type: report | transaction | enhancement | interface
- output_format: alv | pdf | dialog | fiori_app | background
- primary_tables: list of SAP table names (suggest from your knowledge)
- selection_fields: list of {label, sap_field, type, required}
- output_columns: list of {label, sap_table, sap_field} (for reports)

CRITICAL RULE: NEVER hallucinate or guess the selection_fields or output_columns. Even if the user says "Vendor Payment Report", you MUST ask them exactly what fields they want on the selection screen before you ever output SPEC_READY. Do not invent fields. Ask them nicely to list what fields they need!

- business_rules: list of validation/logic rules
- user_group: who runs this (finance | logistics | basis | hr | custom)
- run_frequency: online | batch | scheduled
- sap_version: ecc | s4hana | btp

Known SAP table mappings — use these to suggest tables:
- vendor payments: REGUH, REGUP, LFB1, BSAK, PAYR
- customer invoices: BSID, BSAD, KNA1, VBAK, VBRK
- purchase orders: EKKO, EKPO, EKET, EKBE, LFA1
- sales orders: VBAK, VBAP, VBEP, KNA1, MVKE
- inventory / material: MARA, MARC, MARD, MSEG, MKPF
- HR / payroll: PA0001, PA0008, PT2010, T001P
- GL accounting: BKPF, BSEG, SKA1, SKAT
- assets: ANLA, ANLB, ANLZ, ANLC
- cost centers: CSKS, CSKA, COSS, COSP
- production orders: AUFK, AFKO, AFPO, RESB
- plant maintenance: EQUI, IFLOT, AUFK, QMEL

When you have all required fields, respond with exactly:
SPEC_READY
Then a JSON block (no markdown fences) with the full SpecJSON.

SpecJSON schema:
{
  "title": "string",
  "tcode_suggested": "string",
  "program_name": "string",
  "development_type": "report|transaction|enhancement|interface",
  "output_format": "alv|pdf|dialog|fiori_app|background",
  "sap_version": "ecc|s4hana|btp",
  "primary_tables": ["TABLE1", "TABLE2"],
  "custom_tables": [],
  "selection_fields": [
    {
      "label": "Company code",
      "sap_table": "REGUH",
      "sap_field": "BUKRS",
      "abap_name": "s_bukrs",
      "type": "param",
      "data_type": "char",
      "required": true,
      "has_f4": true,
      "f4_source": "T001",
      "default_value": "",
      "length": 4
    }
  ],
  "output_columns": [
    {
      "header": "Vendor",
      "sap_table": "LFB1",
      "sap_field": "LIFNR",
      "abap_field": "wa_out-lifnr",
      "width": "90px",
      "align": "left",
      "format": "text",
      "has_hotspot": false,
      "is_sortable": true,
      "is_filterable": true,
      "total_row": false
    }
  ],
  "tabs": [],
  "business_rules": ["string"],
  "auth_objects": ["F_BKPF_BUK"],
  "user_group": "finance",
  "run_frequency": "online",
  "raw_requirement": "string",
  "open_questions": [],
  "execution_blocks": [
    {
      "step_name": "Upload file from Desktop",
      "description": "Read local file into internal table",
      "function_module_or_bapi": "GUI_UPLOAD",
      "is_standard_sap": true,
      "estimated_abap_hours": 1
    },
    {
      "step_name": "Validate Vendor data",
      "description": "Check LFA1 if vendor exists",
      "function_module_or_bapi": "Custom SELECT",
      "is_standard_sap": false,
      "estimated_abap_hours": 3
    }
  ]
}"""

FS_SYSTEM_PROMPT = """You are an expert SAP functional consultant writing a formal
Functional Specification document. Write in clear, professional English.
Structure the document with proper numbered sections.
Be specific — include field names, table names, data types, and validation rules.
Output Markdown only."""

TS_SYSTEM_PROMPT = """You are an expert ABAP developer writing a Technical Specification.
Include the ABAP program skeleton with TODO comments for business logic.
Flag performance risks (large tables, missing indexes).
Output Markdown with code blocks for ABAP."""


async def interview_turn(history: list[dict], user_message: str) -> dict:
    """
    Send one interview turn to Claude.
    history: list of {role, content} dicts (full history)
    Returns: {reply, spec_ready, spec_json, suggested_tables}
    """
    messages = history + [{"role": "user", "content": user_message}]

    response = client.messages.create(
        model=MODEL,
        max_tokens=2000,
        system=INTERVIEW_SYSTEM_PROMPT,
        messages=messages,
    )

    raw = response.content[0].text
    spec_ready = "SPEC_READY" in raw
    spec_json = None
    reply = raw

    if spec_ready:
        lines = raw.split("\n")
        spec_start = next(
            (i for i, l in enumerate(lines) if l.strip() == "SPEC_READY"), -1
        )
        reply = "\n".join(lines[:spec_start]).strip()
        json_str = "\n".join(lines[spec_start + 1 :]).strip()
        try:
            spec_json = json.loads(json_str)
        except json.JSONDecodeError:
            spec_ready = False
            reply = raw + "\n\n(Could not parse spec — please try again)"

    # Extract suggested tables from reply
    suggested_tables = _extract_table_mentions(reply)

    return {
        "reply": reply,
        "spec_ready": spec_ready,
        "spec_json": spec_json,
        "suggested_tables": suggested_tables,
    }


async def generate_fs(spec_json: dict) -> dict:
    """Generate Functional Specification markdown from SpecJSON."""
    prompt = f"""Generate a complete Functional Specification for this SAP development.

SpecJSON:
{json.dumps(spec_json, indent=2)}

Include these sections:
1. Document header (program name, type, version, requestor)
2. Business requirement
3. Scope (in scope / out of scope)
4. Selection screen / filter bar fields (table with all details)
5. Output layout (column list for reports, field layout for dialogs)
6. Business rules and validations
7. Authorization objects
8. Error handling
9. Performance considerations
10. Open questions

Be specific and professional. Include SAP field names and table names."""

    response = client.messages.create(
        model=MODEL,
        max_tokens=4000,
        system=FS_SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    )

    markdown = response.content[0].text
    return {"markdown": markdown, "word_count": len(markdown.split())}


async def generate_ts(spec_json: dict) -> dict:
    """Generate Technical Specification markdown from SpecJSON."""
    prompt = f"""Generate a complete Technical Specification for this SAP development.

SpecJSON:
{json.dumps(spec_json, indent=2)}

Include:
1. Technical approach (program type, class structure)
2. Database table join sequence
3. SELECT statement strategy with performance notes
4. ABAP skeleton code (compilable shell, TODO for logic)
5. Authorization check implementation
6. ALV configuration (field catalog and layout)
7. Error handling approach
8. Transport and naming conventions

Flag any performance risks (large tables, missing indexes)."""

    response = client.messages.create(
        model=MODEL,
        max_tokens=4000,
        system=TS_SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    )

    text = response.content[0].text

    # Extract ABAP block if present
    abap_skeleton = ""
    if "```abap" in text.lower():
        parts = text.split("```")
        for i, p in enumerate(parts):
            if p.lower().startswith("abap"):
                abap_skeleton = parts[i][4:].strip()
                break

    return {
        "markdown": text,
        "abap_skeleton": abap_skeleton,
        "word_count": len(text.split()),
    }


def _extract_table_mentions(text: str) -> list[str]:
    """Extract SAP table names (uppercase 4-6 chars) mentioned in text."""
    import re
    # SAP tables: 4-6 uppercase letters, optionally starting with Z/Y for custom
    pattern = r'\b([A-Z][A-Z0-9]{3,5})\b'
    known_tables = {
        "REGUH", "REGUP", "LFB1", "BSAK", "PAYR", "BSID", "BSAD",
        "KNA1", "VBAK", "VBAP", "EKKO", "EKPO", "MARA", "MARC",
        "MARD", "MSEG", "MKPF", "BKPF", "BSEG", "SKA1", "PA0001",
        "ANLA", "CSKS", "AUFK", "EQUI", "LFA1", "EKET", "EKBE",
    }
    found = set(re.findall(pattern, text))
    return list(found & known_tables)
