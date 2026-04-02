# SpecForge — Phased Build Plan

## Overview

| Phase | Name                    | Duration | Deliverable                              |
|-------|-------------------------|----------|------------------------------------------|
| 1     | Foundation + Canvas     | Week 1–2 | Working drag-drop builder, 3 UI versions |
| 2     | AI Interview + Spec     | Week 3–4 | Interview → auto-populated canvas        |
| 3     | Export + Sharing        | Week 5   | PNG/PDF/shareable links                  |
| 4     | Documents + Cost        | Week 6–7 | FS/TS/cost estimate generation           |
| 5     | Polish + Launch         | Week 8   | Auth, project save/load, public beta     |

---

## Phase 1 — Foundation + Canvas (Week 1–2)

### 1.1 Project scaffold
- [ ] `npm create vite@latest specforge -- --template react-ts`
- [ ] Install dependencies: `tailwindcss dnd-kit zustand react-router-dom`
- [ ] Install SAP: `@ui5/webcomponents @ui5/webcomponents-fiori @ui5/webcomponents-icons`
- [ ] Install export: `html2canvas jspdf`
- [ ] Configure Tailwind
- [ ] Set up FastAPI backend with SQLite
- [ ] Set up `concurrently` for `npm run dev:all`
- [ ] Create `.env.example`
- [ ] Set up ESLint + Prettier with project rules

### 1.2 App shell
- [ ] `src/pages/Home.tsx` — project list (empty state for now)
- [ ] `src/pages/Builder.tsx` — three-column layout: palette | canvas | properties
- [ ] React Router routes: `/` → Home, `/builder/:projectId` → Builder, `/preview/:id` → Preview
- [ ] `src/stores/uiStore.ts` — active panel, selected component id, active version
- [ ] `src/stores/canvasStore.ts` — canvas state, undo/redo stack
- [ ] `src/stores/projectStore.ts` — project metadata

### 1.3 UI version + floorplan picker
- [ ] Version picker component (Classic GUI / Fiori 3 / Horizon) — shown on new project
- [ ] `src/lib/floorplans.ts` — define all floorplan region layouts
- [ ] Floorplan picker — shows available floorplans for chosen version
- [ ] Canvas initialises with chosen floorplan shell on selection
- [ ] Version + floorplan locked after first component is placed (warn dialog to change)

### 1.4 Canvas engine
- [ ] `src/components/canvas/Canvas.tsx` — main droppable surface
- [ ] `src/components/canvas/CanvasRegion.tsx` — droppable region inside floorplan
- [ ] `src/components/canvas/CanvasComponent.tsx` — draggable component wrapper
- [ ] `src/components/canvas/SelectionBox.tsx` — blue selection border + resize handles
- [ ] `src/components/canvas/Grid.tsx` — optional 8px grid overlay (toggle)
- [ ] Snap-to-grid (8px) on drop and drag
- [ ] Multi-select with Shift+click
- [ ] Delete selected with Delete key
- [ ] Undo/redo with Ctrl+Z / Ctrl+Y (50 step history)
- [ ] `src/agents/canvasAgent.ts` — all canvas mutations

### 1.5 Component palette
- [ ] `src/components/palette/Palette.tsx` — left sidebar
- [ ] `src/components/palette/PaletteSection.tsx` — collapsible category
- [ ] `src/components/palette/PaletteItem.tsx` — draggable source item
- [ ] `src/lib/componentRegistry.ts` — master list of all components + metadata
- [ ] Filter palette by active ui_version (only show compatible components)
- [ ] Search box to filter palette items

### 1.6 Component registry — define all components

**Classic SAP GUI components:**
- [ ] `param-input` — single field input (with optional F4 button)
- [ ] `select-option` — from/to range with arrow button
- [ ] `checkbox` — SAP style checkbox
- [ ] `radio-button` — SAP style radio
- [ ] `pushbutton` — SAP button (3D border style)
- [ ] `alv-grid` — ALV output table (configurable columns)
- [ ] `tabstrip` — tabbed container
- [ ] `group-box` — labelled group frame
- [ ] `text-field` — display-only text
- [ ] `status-bar` — bottom status bar
- [ ] `toolbar` — SAP toolbar row with buttons
- [ ] `title-band` — blue title header band
- [ ] `dropdown` — SAP listbox/dropdown
- [ ] `f4-popup` — matchcode popup (modal)

**Fiori 3 components (use ui5 web components):**
- [ ] `ui5-input` — Fiori text input
- [ ] `ui5-select` — Fiori dropdown
- [ ] `ui5-checkbox` — Fiori checkbox
- [ ] `ui5-radio-button-group` — Fiori radio group
- [ ] `ui5-date-picker` — Fiori date picker
- [ ] `ui5-button` (Default / Emphasized / Positive / Negative / Transparent)
- [ ] `ui5-table` — Fiori responsive table
- [ ] `ui5-panel` — collapsible panel
- [ ] `ui5-dialog` — modal dialog
- [ ] `ui5-wizard` — step wizard
- [ ] `ui5-tab-container` — tabstrip
- [ ] `ui5-text-area` — multiline input
- [ ] `ui5-file-uploader` — file upload
- [ ] `ui5-rating-indicator` — star rating
- [ ] `ui5-badge` — status badge
- [ ] `ui5-toolbar` — Fiori toolbar
- [ ] `ui5-shellbar` — top navigation bar (for full Fiori layout)

**Horizon (Morning Horizon theme — same components, different theme token):**
- [ ] All Fiori 3 components with `data-ui5-theme="sap_horizon"` attribute set

### 1.7 Properties panel
- [ ] `src/components/properties/PropertiesPanel.tsx` — right sidebar
- [ ] `src/components/properties/SlotEditor.tsx` — edit slot values (text inputs per slot)
- [ ] `src/components/properties/PropEditor.tsx` — toggle props (required, disabled, width)
- [ ] `src/components/properties/PositionEditor.tsx` — x/y/w/h numeric inputs
- [ ] Show "nothing selected" empty state when no component selected
- [ ] Live update canvas as properties are edited (no save button)

### 1.8 Classic SAP GUI renderers
- [ ] `src/components/sap-classic/ClassicInput.tsx`
- [ ] `src/components/sap-classic/ClassicSelectOption.tsx`
- [ ] `src/components/sap-classic/ClassicALV.tsx`
- [ ] `src/components/sap-classic/ClassicTabstrip.tsx`
- [ ] `src/components/sap-classic/ClassicGroupBox.tsx`
- [ ] `src/components/sap-classic/ClassicToolbar.tsx`
- [ ] `src/components/sap-classic/ClassicTitleBand.tsx`
- [ ] `src/components/sap-classic/ClassicCheckbox.tsx`
- [ ] `src/components/sap-classic/ClassicRadioButton.tsx`
- [ ] `src/components/sap-classic/ClassicDropdown.tsx`
- [ ] `src/components/sap-classic/ClassicStatusBar.tsx`
- [ ] Shared CSS module: `classic.module.css` (colors, fonts, borders)
- [ ] Classic window chrome: titlebar, menubar, toolbar row, status bar

### 1.9 Fiori 3 renderers
- [ ] `src/components/sap-fiori3/` — thin wrappers around ui5-webcomponents
- [ ] Load UI5 Web Components from CDN in index.html
- [ ] Set theme: `sap_fiori_3` for Fiori 3
- [ ] Fiori 3 shell: ShellBar, SideNavigation (from @ui5/webcomponents-fiori)
- [ ] List Report floorplan: FilterBar + Table layout
- [ ] Object Page floorplan: AnchorBar + Section/SubSection layout

### 1.10 Horizon renderers
- [ ] `src/components/sap-horizon/` — same as fiori3 but theme `sap_horizon`
- [ ] Theme toggle: clicking version switcher updates `data-ui5-theme` on body

### 1.11 Floorplan templates
- [ ] Classic: SelectionScreen, ALVOutput, DialogTransaction, DocumentDisplay
- [ ] Fiori 3: ListReport, ObjectPage, OverviewPage, Worklist
- [ ] Horizon: ListReport, ObjectPage, FlexibleColumnLayout, OverviewPage

---

## Phase 2 — AI Interview + Auto-population (Week 3–4)

### 2.1 Backend setup
- [ ] `backend/main.py` — FastAPI app, CORS, routers
- [ ] `backend/models.py` — Project, ConversationHistory models
- [ ] `backend/claude_client.py` — Anthropic SDK, system prompt injection
- [ ] `backend/routers/projects.py` — GET/POST/PUT/DELETE /projects
- [ ] `backend/routers/interview.py` — POST /interview/message
- [ ] `requirements.txt`: `fastapi uvicorn anthropic sqlalchemy python-dotenv`

### 2.2 Interview UI
- [ ] `src/pages/Interview.tsx` — full interview page
- [ ] Chat-style message list (AI left, user right)
- [ ] Question card component (with multiple-choice options for structured questions)
- [ ] SAP table suggestion pills (clickable to add to spec)
- [ ] Progress indicator (which spec fields are filled)
- [ ] "Generate mockup" button appears when SPEC_READY detected

### 2.3 Interview agent
- [ ] `src/agents/interviewAgent.ts`
- [ ] POST to `/interview/message` with history + new message
- [ ] Parse SPEC_READY trigger from response
- [ ] Extract SpecJSON from response
- [ ] Store SpecJSON in projectStore

### 2.4 Slot filler agent
- [ ] `src/agents/slotFillerAgent.ts`
- [ ] `mapSpecToComponents(spec: SpecJSON): CanvasComponent[]`
- [ ] Mapping rules for all field types (see AGENTS.md)
- [ ] Auto-choose floorplan from spec.floorplan
- [ ] Unit tests for all mapping cases

### 2.5 Auto-population flow
- [ ] On "Generate mockup": run slotFillerAgent → canvasAgent.loadFromSpec()
- [ ] Animate components appearing on canvas (stagger 50ms each)
- [ ] Show "X components placed" toast
- [ ] User can immediately edit any component via properties panel

---

## Phase 3 — Export + Sharing (Week 5)

### 3.1 PNG / PDF export
- [ ] `src/lib/export.ts` — exportToPNG(), exportToPDF()
- [ ] html2canvas on canvas DOM node
- [ ] jsPDF wrapping PNG
- [ ] Export button in topbar with dropdown (PNG / PDF / JSON)
- [ ] Show loading spinner during export

### 3.2 Shareable preview links
- [ ] `src/pages/Preview.tsx` — read-only canvas view
- [ ] Encode CanvasState as gzip + base64 URL param
- [ ] `/preview?s=<encoded>` route — no login required
- [ ] Preview page shows canvas in read-only mode
- [ ] "Copy link" button in topbar
- [ ] Expiry notice: "Links contain full canvas data — no server storage needed"

### 3.3 JSON import/export
- [ ] Export CanvasState as JSON file download
- [ ] Import JSON: drag-and-drop JSON onto Home page or File menu
- [ ] Version field in JSON to handle future migrations

---

## Phase 4 — Documents + Cost Estimate (Week 6–7)

### 4.1 FS generator
- [ ] `src/agents/specAgent.ts` — generateFS(spec: SpecJSON): string
- [ ] Backend route: POST /spec/fs — returns Markdown
- [ ] FS document viewer panel (right side, slide-in)
- [ ] Copy to clipboard button
- [ ] Download as .md / .docx

### 4.2 TS generator
- [ ] `generateTS(spec: SpecJSON): string`
- [ ] ABAP skeleton in code block (monospace, syntax highlight)
- [ ] Performance warnings (flag large tables: BSEG, MSEG, etc.)

### 4.3 Cost estimator
- [ ] `src/lib/costEstimator.ts` — pure function, no API
- [ ] Input: spec complexity signals (table count, field count, dev type)
- [ ] Output: phase breakdown table with AI estimate vs vendor typical
- [ ] Negotiation target calculation
- [ ] Cost breakdown UI panel

### 4.4 SAP data download guide
- [ ] Auto-generate SE16 instructions for each primary table
- [ ] List required fields per table
- [ ] Show as step-by-step checklist in UI

---

## Phase 5 — Polish + Launch (Week 8)

### 5.1 Project persistence
- [ ] Save project to backend on every canvas change (debounce 2s)
- [ ] Load project from backend on Builder mount
- [ ] Project list on Home page with thumbnails (canvas screenshot)
- [ ] Duplicate project
- [ ] Delete project with confirmation

### 5.2 Auth (basic)
- [ ] Simple email + magic link auth (no passwords)
- [ ] Projects belong to user
- [ ] Shareable preview links remain public

### 5.3 UX polish
- [ ] Keyboard shortcuts reference (? key)
- [ ] Onboarding tooltip tour (first time user)
- [ ] Empty canvas placeholder with "Start from interview" + "Start blank" CTAs
- [ ] Component search in palette
- [ ] Right-click context menu on canvas (duplicate, delete, bring to front)
- [ ] Canvas zoom (50%–200%) with Ctrl+scroll

### 5.4 Testing + QA
- [ ] Unit tests for all agents (Jest)
- [ ] E2E tests for core flows (Playwright): new project → add components → export
- [ ] Cross-browser: Chrome, Firefox, Safari, Edge
- [ ] Test all 3 UI versions render correctly
- [ ] Test all floorplans initialize correctly

### 5.5 Deployment
- [ ] Dockerfile for backend
- [ ] Vercel/Netlify config for frontend
- [ ] Postgres migration scripts
- [ ] Environment variable documentation
- [ ] README with setup instructions

---

## Definition of Done (per task)

A task is done when:
1. Code is written and passes TypeScript strict mode with no errors
2. Component renders correctly in all 3 UI versions where applicable
3. No console errors or warnings in browser
4. Relevant unit test written and passing
5. PR reviewed (even if solo — self-review checklist)
