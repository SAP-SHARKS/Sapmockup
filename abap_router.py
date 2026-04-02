"""
ABAP Standards Router — backend side.

Reads the correct standards document from disk and injects it into
every ABAP generation prompt. Called by claude_client.py before
any code generation request.
"""

import os
import re
from pathlib import Path

DOCS_DIR = Path(__file__).parent.parent / "docs"


def get_standards_doc(sap_version: str) -> str:
    """
    Read the correct standards document for the given SAP version.
    Returns the full document content as a string.
    """
    if sap_version in ("s4hana", "btp"):
        doc_path = DOCS_DIR / "ABAP_STANDARDS_S4HANA.md"
    else:
        doc_path = DOCS_DIR / "ABAP_STANDARDS_ECC.md"

    if not doc_path.exists():
        return f"[Standards document not found at {doc_path}]"

    return doc_path.read_text(encoding="utf-8")


def get_version_warnings(spec_json: dict) -> list[str]:
    """
    Returns version-specific warnings based on the spec.
    These are injected into the generation prompt.
    """
    warnings = []
    sap_version    = spec_json.get("sap_version", "ecc")
    primary_tables = [t.upper() for t in spec_json.get("primary_tables", [])]
    custom_tables  = spec_json.get("custom_tables", [])
    dev_type       = spec_json.get("development_type", "report")
    output_format  = spec_json.get("output_format", "alv")

    if sap_version == "ecc":
        if any(t in primary_tables for t in ["BSEG", "BSIK", "BSAK"]):
            warnings.append(
                "BSEG is a cluster table — always include BUKRS + GJAHR + BELNR "
                "in WHERE clause. Never read BSEG without these key fields."
            )
        if any(t in primary_tables for t in ["MSEG", "MKPF"]):
            warnings.append(
                "MSEG is very large — always restrict by WERKS, MATNR, or BWART "
                "in addition to a date range. Never read without restrictions."
            )
        if output_format == "alv":
            warnings.append(
                "Use CL_SALV_TABLE for ALV. Never use REUSE_ALV_GRID_DISPLAY."
            )
        warnings.append(
            "Never SELECT inside a LOOP. Use FOR ALL ENTRIES with IS NOT INITIAL check."
        )
        warnings.append(
            "Use FIELD-SYMBOLS with ASSIGNING for all LOOP AT statements on large tables."
        )
        warnings.append(
            "Include AUTHORITY-CHECK before any data retrieval. Program must not run "
            "if user is not authorized for the company code."
        )

    elif sap_version in ("s4hana", "btp"):
        if any(t in primary_tables for t in ["BSEG", "BKPF", "BSIK", "BSAK"]):
            warnings.append(
                "⚠️  CRITICAL: BSEG/BKPF are deprecated for new development in S/4HANA. "
                "USE ACDOCA INSTEAD. Always filter ACDOCA with RLDNR = '0L' (leading ledger)."
            )
        if any(t in primary_tables for t in ["MSEG", "MKPF"]):
            warnings.append(
                "⚠️  CRITICAL: MSEG/MKPF replaced by MATDOC in S/4HANA. Use MATDOC."
            )
        if "KONV" in primary_tables:
            warnings.append(
                "⚠️  KONV replaced by PRCD_ELEMENTS in S/4HANA 1610+. Use PRCD_ELEMENTS."
            )
        warnings.append(
            "Use new Open SQL syntax: @DATA inline declarations, string templates |{ }|, "
            "aggregate functions (SUM/COUNT/MAX) in SELECT instead of ABAP loops."
        )
        warnings.append(
            "All logic must be in a class lcl_main with methods: "
            "validate_input, get_data, process_data, display_data. No standalone FORMs."
        )
        warnings.append(
            "Check if a standard SAP CDS view (I_*) exists before writing direct table reads."
        )
        if dev_type == "enhancement":
            warnings.append(
                "Use new kernel BAdI CLASS ... INTERFACES syntax. "
                "Do NOT use GET_INSTANCE (classic BAdI pattern)."
            )
        warnings.append(
            "Never use FOR ALL ENTRIES on ACDOCA — use JOINs or subqueries instead."
        )

    if custom_tables:
        warnings.append(
            f"Custom Z-tables referenced: {', '.join(custom_tables)}. "
            "Add a TODO comment listing these — they must exist in the target system before activation."
        )

    return warnings


def build_abap_system_prompt(sap_version: str) -> str:
    """
    Builds the system prompt for ABAP code generation.
    Includes the full standards document.
    """
    standards = get_standards_doc(sap_version)
    version_label = {
        "ecc":    "SAP ECC 6.0",
        "s4hana": "SAP S/4HANA",
        "btp":    "SAP BTP / S/4HANA Cloud",
    }.get(sap_version, "SAP ECC 6.0")

    return f"""You are a senior SAP ABAP developer with 15+ years of experience writing 
production-grade code for {version_label} systems.

The following standards document defines MANDATORY coding rules for this project.
Read it completely. Every rule applies to the code you generate.

═══════════════════════════════════════════════════════════════
ABAP CODING STANDARDS — {version_label.upper()}
═══════════════════════════════════════════════════════════════

{standards}

═══════════════════════════════════════════════════════════════
END OF STANDARDS DOCUMENT
═══════════════════════════════════════════════════════════════

Your code will be reviewed by an experienced ABAP developer before transport.
Write production-quality code. Not tutorial code. Not simplified code.
When uncertain about SAP-specific behaviour, mark with a clear TODO rather than guessing.
"""


def build_abap_generation_prompt(spec_json: dict, example_code: str | None = None) -> str:
    """
    Builds the full user-turn prompt for ABAP generation.
    Includes warnings and optional example code.
    """
    warnings = get_version_warnings(spec_json)

    warning_block = ""
    if warnings:
        warning_block = "\n⚠️  SPECIFIC WARNINGS — READ BEFORE CODING:\n"
        warning_block += "\n".join(f"  • {w}" for w in warnings)
        warning_block += "\n"

    example_block = ""
    if example_code:
        example_block = f"""
REFERENCE EXAMPLE — follow this structure and coding style exactly:
```abap
{example_code}
```
"""

    import json
    spec_str = json.dumps(spec_json, indent=2)

    return f"""Generate complete, production-ready ABAP code for this specification.

{warning_block}
SPECIFICATION:
{spec_str}

REQUIREMENTS FOR YOUR OUTPUT:
1. Follow every rule in the standards document injected in the system prompt
2. Use the exact naming conventions from the standards (ty_, tty_, gt_, lt_, ls_, etc.)
3. Include the full program header comment block with description and table list
4. Include authority check — program must fail gracefully if not authorized
5. Generate the COMPLETE program — no truncation, no "..." placeholders
6. Mark business logic gaps with: "TODO: Implement — [specific description]"
7. Generate ALV column definitions for EVERY output field in the spec
8. Comment every major section (selection screen, data retrieval, ALV, etc.)
9. End the program with a "DEVELOPER NOTES" section (in comments) listing:
   - TODO items requiring human implementation
   - Performance risks or large-table warnings
   - Z-tables / Z-objects that must exist before activation
   - Transport dependencies (message classes, data elements, etc.)
{example_block}
Generate the complete ABAP program now:"""


def check_generated_code(code: str, sap_version: str) -> list[str]:
    """
    Static checks on generated code to catch common mistakes.
    Returns list of issues found. Empty list = passed.
    """
    issues = []

    if sap_version in ("s4hana", "btp"):
        if re.search(r"from\s+bseg", code, re.IGNORECASE):
            issues.append("BSEG used in S/4HANA — should be ACDOCA")
        if re.search(r"from\s+bkpf", code, re.IGNORECASE):
            issues.append("BKPF used in S/4HANA — should be ACDOCA")
        if re.search(r"from\s+mseg", code, re.IGNORECASE):
            issues.append("MSEG used in S/4HANA — should be MATDOC")
        if re.search(r"reuse_alv_grid_display", code, re.IGNORECASE):
            issues.append("REUSE_ALV_GRID_DISPLAY used — should be CL_SALV_TABLE")
        if re.search(r"cl_exithandler=>get_instance", code, re.IGNORECASE):
            issues.append("Classic BAdI pattern used — should use new kernel BAdI")
        if re.search(r"\bconcatenate\b", code, re.IGNORECASE):
            issues.append("CONCATENATE used — should use string templates |{ }|")
        if re.search(r"for all entries", code, re.IGNORECASE) and \
           re.search(r"acdoca", code, re.IGNORECASE):
            issues.append("FOR ALL ENTRIES used with ACDOCA — use JOINs instead")

    if sap_version == "ecc":
        if re.search(r"from\s+acdoca", code, re.IGNORECASE):
            issues.append("ACDOCA used in ECC program — table does not exist in ECC")
        if re.search(r"from\s+matdoc", code, re.IGNORECASE):
            issues.append("MATDOC used in ECC program — table does not exist in ECC")

    # Universal checks
    loop_select = re.search(
        r"loop at.*?\n.*?select\b",
        code,
        re.IGNORECASE | re.DOTALL
    )
    if loop_select:
        issues.append("Possible SELECT inside LOOP detected — verify and fix")

    if re.search(r"select \*", code, re.IGNORECASE):
        issues.append("SELECT * detected — always specify field list")

    if not re.search(r"authority-check", code, re.IGNORECASE):
        issues.append("No AUTHORITY-CHECK found — add authorization check")

    return issues
