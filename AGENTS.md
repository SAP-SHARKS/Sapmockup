# SpecForge — Agent Roles & Responsibilities

Each agent has a single responsibility. They communicate through well-defined
interfaces. No agent reaches into another agent's domain.

---

## Agent 1 — Canvas Agent
**File:** `src/agents/canvasAgent.ts`
**Owns:** Everything that happens on the drag-drop canvas

### Responsibilities
- Add / remove / move / resize components on canvas
- Maintain z-index ordering
- Handle component selection and multi-select
- Snap-to-grid logic
- Enforce region boundaries (components can't be dragged outside their floorplan region)
- Undo / redo stack (max 50 steps)

### Interface
```typescript
interface CanvasAgent {
  addComponent(type: string, regionId: string, position: XY): string  // returns new id
  removeComponent(id: string): void
  moveComponent(id: string, position: XY): void
  resizeComponent(id: string, size: WH): void
  selectComponent(id: string | null): void
  duplicateComponent(id: string): string
  undo(): void
  redo(): void
  clearCanvas(): void
  loadFromSpec(spec: SlotFilledSpec): void  // used by slotFillerAgent
}
```

### Rules
- Never calls Claude API
- Never reads from backend directly
- All mutations go through Zustand canvasStore actions
- Grid size is 8px — all positions snap to 8px grid

---

## Agent 2 — Interview Agent
**File:** `src/agents/interviewAgent.ts`  
**Backend:** `backend/routers/interview.py`
**Owns:** The AI-powered requirements gathering conversation

### Responsibilities
- Manage conversation history (sent to Claude with every turn)
- Determine when enough info has been gathered (trigger: 8+ questions answered)
- Extract structured data from conversation into SpecJSON format
- Suggest SAP tables based on described functionality
- Ask smart follow-up questions based on previous answers
- Detect the likely screen type from requirements

### System prompt (send to Claude on every call)
```
You are an expert SAP functional consultant helping gather requirements
for a new SAP development. Your job is to ask structured questions and
extract a precise specification.

Ask ONE question at a time. Be concise. After each answer, acknowledge
briefly then ask the next most important question.

Track these required fields - do not proceed to spec generation until all are known:
- development_type: report | transaction | enhancement | interface
- output_format: alv | pdf | dialog | fiori_app | background
- primary_tables: list of SAP table names (suggest from your knowledge)
- selection_fields: list of {label, sap_field, type, required}
- output_columns: list of {label, sap_table, sap_field} (for reports)
- business_rules: list of validation/logic rules
- user_group: who runs this (finance | logistics | basis | hr | custom)
- run_frequency: online | batch | scheduled
- sap_version: ecc | s4hana | btp

When you have all fields, respond with exactly:
"SPEC_READY" on its own line, then a JSON block with all fields.

Known SAP table mappings (use these to suggest tables):
- vendor payments: REGUH, REGUP, LFB1, BSAK, PAYR
- customer invoices: BSID, BSAD, KNA1, VBAK, VBRK
- purchase orders: EKKO, EKPO, EKET, EKBE, LFA1
- sales orders: VBAK, VBAP, VBEP, KNA1, MVKE
- inventory: MARA, MARC, MARD, MSEG, MKPF
- HR / payroll: PA0001, PA0008, PT2010, T001P
- GL accounting: BKPF, BSEG, SKA1, SKAT
- assets: ANLA, ANLB, ANLZ, ANLC
- cost centers: CSKS, CSKA, COSS, COSP
- production orders: AUFK, AFKO, AFPO, RESB
```

### Output format (SpecJSON)
```typescript
interface SpecJSON {
  title: string
  tcode_suggested: string           // e.g. "ZFI_VEND_RPT"
  development_type: DevType
  output_format: OutputFormat
  sap_version: SAPVersion
  ui_version: UIVersion             // derived: ecc→classic, s4hana→horizon
  floorplan: string                 // derived from output_format
  primary_tables: string[]
  selection_fields: SelectionField[]
  output_columns: OutputColumn[]    // empty if not a report
  tabs: TabDef[]                    // empty if no tabstrip
  business_rules: string[]
  user_group: string
  run_frequency: string
  custom_tables: string[]           // Z-tables mentioned by user
}
```

### Rules
- Conversation history is stored in React state, NOT in backend
- Each API call sends full history (Claude has no memory)
- Max 20 conversation turns before forcing SPEC_READY
- Never hallucinate SAP table names — only suggest from known list above

---

## Agent 3 — Slot Filler Agent
**File:** `src/agents/slotFillerAgent.ts`
**Owns:** Translating SpecJSON → canvas components with filled slots

### Responsibilities
- Read SpecJSON from interviewAgent
- Choose the correct floorplan template for the ui_version + floorplan combo
- Instantiate the right components for each spec field
- Fill all slot values from spec data
- Hand the filled component list to canvasAgent.loadFromSpec()

### Mapping logic
```typescript
// Selection fields → input components (with F4 button if has value help)
// Select-options → select-option component pair
// Output columns → ALV table columns
// Tabs → tab strip + tab pages
// Business rules → annotation on relevant component (tooltip slot)
// Required fields → props.required = true → req border styling
```

### Example mapping
```typescript
// SpecJSON selection field:
{ label: "Company code", sap_field: "BUKRS", type: "param", required: true }

// → Canvas component:
{
  type: "input",
  slots: { label: "Company code", placeholder: "e.g. 1000", tooltip: "BUKRS" },
  props: { required: true, hasF4: true, width: "80px" }
}
```

### Rules
- Pure function — given same SpecJSON always produces same canvas layout
- Never calls Claude API (spec is already resolved by interviewAgent)
- Never modifies SpecJSON
- Must handle partial specs gracefully (some fields may be empty)

---

## Agent 4 — Spec Agent
**File:** `src/agents/specAgent.ts`
**Backend:** `backend/routers/spec.py`
**Owns:** Generating FS and TS documents from SpecJSON

### Responsibilities
- Generate Functional Specification document (Markdown + structured sections)
- Generate Technical Specification document
- Generate cost estimate breakdown
- Generate SAP table download instructions

### Output — FS document sections
1. Document header (program name, type, version, requestor, date)
2. Business requirement (plain English from interview)
3. Scope (in/out of scope)
4. Selection screen fields (table: field, label, type, required, validation)
5. Output/screen layout (for reports: column list; for dialogs: field layout)
6. Business rules and validations
7. Authorization objects
8. Error handling
9. Performance considerations
10. Open questions

### Output — TS document sections
1. Technical approach
2. Program type and class structure
3. Database table join sequence
4. SELECT statement strategy (performance notes)
5. ABAP skeleton (compilable shell with TODO comments)
6. Authorization check logic
7. ALV configuration (field catalog, layout)
8. Transport and naming conventions

### Cost estimate logic
```
Base hours per task type (internal benchmark):
  FS writing:        3–5h
  TS writing:        4–8h
  ABAP - simple rpt: 16–24h
  ABAP - complex rpt: 30–50h
  ABAP - dialog:     40–80h
  ABAP - enhancement: 20–40h
  Unit testing:      25% of dev hours
  UAT support:       4–8h
  Transport + docs:  2–4h

Vendor inflation factors (observed):
  FS/TS: 2.5–3x actual
  Dev:   2–2.5x actual
  Test:  2–3x actual
```

### Rules
- Documents are Markdown strings, rendered in the UI
- TS ABAP skeleton is always partial — never claim it compiles fully
- Cost estimates always show as ranges, never single numbers
- Always flag when custom Z-tables are involved (higher risk = higher estimate variance)

---

## Agent 5 — Export Agent
**File:** `src/lib/export.ts`
**Owns:** All export formats

### Responsibilities
- PNG export (html2canvas on the canvas DOM node)
- PDF export (jsPDF wrapping the PNG)
- Shareable link (encode canvas state as base64 URL param)
- JSON export (raw CanvasState for re-import)

### Rules
- Pure functions — no side effects, no state mutations
- PNG/PDF runs client-side only (no server round-trip)
- Shareable links must work without login (public read)
- JSON export includes ui_version and floorplan so it re-imports correctly

---

## Agent communication flow

```
User types requirement
        ↓
  interviewAgent  ←→  Claude API (multi-turn conversation)
        ↓
    SpecJSON
        ↓
  slotFillerAgent  (pure, no API call)
        ↓
  CanvasComponent[]
        ↓
   canvasAgent.loadFromSpec()
        ↓
   Canvas renders
        ↓
  User tweaks manually via properties panel
        ↓
   exportAgent  →  PNG / PDF / Link / JSON
```

---

## What agents must NOT do

| Agent          | Must NOT                                              |
|----------------|-------------------------------------------------------|
| canvasAgent    | Call Claude API, read from backend, modify SpecJSON   |
| interviewAgent | Modify canvas, generate documents, calculate costs    |
| slotFillerAgent| Call Claude API, modify SpecJSON, write to backend    |
| specAgent      | Modify canvas state, call canvasAgent                 |
| exportAgent    | Modify any state, call any API                        |
