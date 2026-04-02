# SpecForge — SAP Mockup Studio

> The SAP prototyping tool that SAP killed. Rebuilt with AI.

SpecForge lets SAP consultants prototype any SAP screen in minutes — Classic GUI,
Fiori 3, or S/4HANA Horizon — without Figma, without SAP access, without a developer.

Describe your requirement in plain English → AI asks smart questions →
Canvas auto-populates with the right SAP components → Export PNG/PDF/shareable link.

---

## Quick start

### Prerequisites
- Node.js 18+
- Python 3.11+
- An Anthropic API key

### 1. Clone and install

```bash
git clone <your-repo>
cd specforge

# Frontend
npm install

# Backend
cd backend
pip install -r requirements.txt
cd ..
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

### 3. Run

```bash
npm run dev:all
```

Open http://localhost:5173

---

## Project structure

See [CLAUDE.md](./CLAUDE.md) for full architecture documentation.

```
specforge/
├── CLAUDE.md        ← Master instructions for AI coding agents
├── AGENTS.md        ← Agent roles and responsibilities
├── PLAN.md          ← Phased build plan with task checklist
├── docs/            ← SAP UI specs, component reference, API contract
├── src/             ← React frontend
│   ├── agents/      ← Interview, slot filler, canvas agents
│   ├── components/  ← SAP renderers + app UI components
│   ├── lib/         ← Component registry, floorplans, export
│   ├── stores/      ← Zustand state (canvas, project, UI)
│   └── pages/       ← Home, Builder, Interview, Preview
└── backend/         ← FastAPI + Claude API
    ├── main.py
    ├── claude_client.py
    └── routers/
```

---

## SAP UI versions supported

| Version | Theme | Used in |
|---------|-------|---------|
| Classic GUI | Windows chrome, monospace | SAP ECC, R/3 |
| Fiori 3 | Quartz Light | S/4HANA 1909–2022 |
| Horizon | Morning Horizon | S/4HANA 2022+, BTP |

---

## Build phases

| Phase | Scope | Status |
|-------|-------|--------|
| 1 | Canvas engine, all 3 UI versions, component palette | 🔲 Build |
| 2 | AI interview + auto-population | 🔲 Build |
| 3 | PNG/PDF/shareable link export | 🔲 Build |
| 4 | FS/TS/cost estimate generation | 🔲 Build |
| 5 | Auth, persistence, polish | 🔲 Build |

See [PLAN.md](./PLAN.md) for the full task checklist.

---

## Key decisions

- **UI5 Web Components** (official SAP open source) for Fiori/Horizon rendering — not custom CSS
- **Classic GUI** uses pure HTML/CSS — no framework, pixel-accurate rendering
- **Templates + AI slot filling** — AI fills content, never designs layout
- **Zustand** for state — simple, no boilerplate, works with dnd-kit
- **dnd-kit** for drag-drop — accessible, React-native, no jQuery

---

## License

MIT
