# Backend API Contract

Base URL: `http://localhost:8000`  
All responses: `{ "data": <payload>, "error": null }` or `{ "data": null, "error": "message" }`  
Content-Type: `application/json`

---

## Projects

### GET /projects
List all projects for current user (no auth in Phase 1 — returns all)
```json
Response 200:
{
  "data": [
    {
      "id": "proj_abc123",
      "title": "Vendor Payment Report",
      "ui_version": "classic",
      "floorplan": "SelectionScreen+ALV",
      "thumbnail": "data:image/png;base64,...",
      "created_at": "2025-01-15T10:00:00Z",
      "updated_at": "2025-01-15T14:30:00Z",
      "component_count": 12
    }
  ]
}
```

### POST /projects
Create new project
```json
Request:
{
  "title": "My new screen",
  "ui_version": "horizon",
  "floorplan": "ListReport"
}

Response 201:
{
  "data": {
    "id": "proj_xyz789",
    "title": "My new screen",
    "ui_version": "horizon",
    "floorplan": "ListReport",
    "canvas_state": null,
    "spec_json": null,
    "created_at": "2025-01-15T15:00:00Z",
    "updated_at": "2025-01-15T15:00:00Z"
  }
}
```

### GET /projects/:id
Get single project with full canvas state
```json
Response 200:
{
  "data": {
    "id": "proj_abc123",
    "title": "Vendor Payment Report",
    "ui_version": "classic",
    "floorplan": "SelectionScreen+ALV",
    "canvas_state": { ...CanvasState },
    "spec_json": { ...SpecJSON },
    "created_at": "...",
    "updated_at": "..."
  }
}
```

### PUT /projects/:id
Save canvas state (called on every change, debounced 2s on frontend)
```json
Request:
{
  "canvas_state": { ...CanvasState },
  "title": "Updated title"         // optional
}

Response 200:
{ "data": { "updated_at": "2025-01-15T15:05:00Z" } }
```

### DELETE /projects/:id
```json
Response 200:
{ "data": { "deleted": true } }
```

### POST /projects/:id/duplicate
```json
Response 201:
{ "data": { "id": "proj_new999", ...newProject } }
```

---

## Interview

### POST /interview/message
Send a message in the interview conversation.
The frontend sends full history every time (Claude has no memory).

```json
Request:
{
  "project_id": "proj_abc123",
  "message": "We need a report showing vendor payments from F110",
  "history": [
    { "role": "assistant", "content": "Hi! Tell me what you need..." },
    { "role": "user", "content": "We need a report showing vendor payments from F110" }
  ]
}

Response 200:
{
  "data": {
    "reply": "Got it — a vendor payment report from the F110 payment run. What output format do you need: ALV grid with Excel export, or PDF?",
    "spec_ready": false,
    "spec_json": null,
    "suggested_tables": ["REGUH", "REGUP", "LFB1", "BSAK"]
  }
}

-- When spec is ready:
Response 200:
{
  "data": {
    "reply": "I have everything I need. Generating your mockup now...",
    "spec_ready": true,
    "spec_json": { ...SpecJSON },
    "suggested_tables": []
  }
}
```

**Backend implementation notes:**
- Strip SPEC_READY line from reply before returning
- Parse JSON block from reply when spec_ready = true
- Validate SpecJSON against schema before returning
- If JSON parse fails, set spec_ready = false and ask Claude to reformat

---

## Spec Generation

### POST /spec/fs
Generate Functional Specification document
```json
Request:
{ "spec_json": { ...SpecJSON } }

Response 200:
{
  "data": {
    "markdown": "# Functional Specification\n\n## Document header\n...",
    "word_count": 1840
  }
}
```

### POST /spec/ts
Generate Technical Specification document
```json
Request:
{ "spec_json": { ...SpecJSON } }

Response 200:
{
  "data": {
    "markdown": "# Technical Specification\n\n## Technical approach\n...",
    "abap_skeleton": "REPORT zrfp_vendor_payment.\n...",
    "word_count": 2100
  }
}
```

### POST /spec/cost
Generate cost estimate
```json
Request:
{ "spec_json": { ...SpecJSON } }

Response 200:
{
  "data": {
    "phases": [
      {
        "name": "FS writing",
        "ai_hours_min": 3,
        "ai_hours_max": 4,
        "vendor_typical_min": 10,
        "vendor_typical_max": 14,
        "risk": "high"
      }
    ],
    "total_ai_min": 42,
    "total_ai_max": 58,
    "total_vendor_typical_min": 90,
    "total_vendor_typical_max": 130,
    "negotiation_target_min": 50,
    "negotiation_target_max": 65,
    "currency": "USD",
    "rate_per_hour": 150
  }
}
```

### POST /spec/data-guide
Generate SE16 download instructions
```json
Request:
{ "spec_json": { ...SpecJSON } }

Response 200:
{
  "data": {
    "instructions": [
      {
        "table": "REGUH",
        "tcode": "SE16",
        "required": true,
        "fields": ["LAUFD", "LAUFI", "LIFNR", "ZALDT", "BUKRS"],
        "where_clause": "BUKRS = '1000' AND ZALDT BETWEEN '20250101' AND '20250131'",
        "estimated_rows": "< 10,000 typically safe"
      }
    ]
  }
}
```

---

## Export

### POST /export/thumbnail
Save canvas thumbnail (called after project save)
```json
Request:
{
  "project_id": "proj_abc123",
  "image_data": "data:image/png;base64,..."   // from html2canvas
}

Response 200:
{ "data": { "saved": true } }
```

---

## Health

### GET /health
```json
Response 200:
{ "data": { "status": "ok", "version": "0.1.0" } }
```

---

## Error codes

| HTTP | Code              | Meaning                              |
|------|-------------------|--------------------------------------|
| 400  | INVALID_REQUEST   | Missing or malformed request body    |
| 404  | NOT_FOUND         | Project or resource not found        |
| 422  | SCHEMA_ERROR      | SpecJSON failed validation           |
| 429  | RATE_LIMITED      | Claude API rate limit hit            |
| 500  | CLAUDE_ERROR      | Claude API returned an error         |
| 500  | INTERNAL_ERROR    | Unexpected server error              |
