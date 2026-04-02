/**
 * Floorplan definitions.
 * Each floorplan defines named regions with their positions and constraints.
 * Components are dropped into regions, not onto a free canvas.
 */

import type { UIVersion } from "./componentRegistry"

export interface Region {
  id: string
  label: string
  x: number
  y: number
  w: number
  h: number
  minH?: number
  grows?: boolean           // region expands vertically as content is added
  locked?: boolean          // cannot drop components here (structural only)
  background?: string
}

export interface Floorplan {
  id: string
  label: string
  version: UIVersion
  description: string
  canvasW: number
  canvasH: number
  regions: Region[]
}

// ─────────────────────────────────────────────────────
// CLASSIC SAP GUI
// ─────────────────────────────────────────────────────

export const CLASSIC_SELECTION_ALV: Floorplan = {
  id: "SelectionScreen+ALV",
  label: "Selection screen + ALV output",
  version: "classic",
  description: "Standard report: selection screen on top, ALV grid output below",
  canvasW: 900,
  canvasH: 700,
  regions: [
    {
      id: "chrome",
      label: "SAP window chrome",
      x: 0, y: 0, w: 900, h: 80,
      locked: true,
      background: "transparent",
    },
    {
      id: "content",
      label: "Content area",
      x: 0, y: 80, w: 900, h: 560,
      grows: true,
      background: "transparent",
    },
    {
      id: "statusbar",
      label: "Status bar",
      x: 0, y: 660, w: 900, h: 22,
      locked: true,
      background: "transparent",
    },
  ],
}

export const CLASSIC_DIALOG: Floorplan = {
  id: "DialogTransaction",
  label: "Dialog transaction",
  version: "classic",
  description: "Dialog program with tabstrip — for data entry transactions",
  canvasW: 900,
  canvasH: 700,
  regions: [
    {
      id: "chrome",
      label: "SAP window chrome",
      x: 0, y: 0, w: 900, h: 80,
      locked: true,
      background: "transparent",
    },
    {
      id: "header",
      label: "Document header",
      x: 0, y: 80, w: 900, h: 80,
      background: "transparent",
    },
    {
      id: "tabs",
      label: "Tab strip area",
      x: 0, y: 160, w: 900, h: 30,
      background: "transparent",
    },
    {
      id: "content",
      label: "Tab content",
      x: 0, y: 190, w: 900, h: 410,
      grows: true,
      background: "transparent",
    },
    {
      id: "footer",
      label: "Footer / buttons",
      x: 0, y: 600, w: 900, h: 60,
      background: "transparent",
    },
    {
      id: "statusbar",
      label: "Status bar",
      x: 0, y: 660, w: 900, h: 22,
      locked: true,
      background: "transparent",
    },
  ],
}

export const CLASSIC_DOCUMENT: Floorplan = {
  id: "DocumentDisplay",
  label: "Document display",
  version: "classic",
  description: "FB03-style — header fields left + right, line items below",
  canvasW: 900,
  canvasH: 700,
  regions: [
    {
      id: "chrome",
      label: "SAP window chrome",
      x: 0, y: 0, w: 900, h: 80,
      locked: true,
      background: "transparent",
    },
    {
      id: "doc-header-band",
      label: "Document header band (blue)",
      x: 0, y: 80, w: 900, h: 28,
      background: "#003399",
    },
    {
      id: "header-left",
      label: "Header fields — left",
      x: 0, y: 108, w: 450, h: 160,
      background: "transparent",
    },
    {
      id: "header-right",
      label: "Header fields — right",
      x: 450, y: 108, w: 450, h: 160,
      background: "transparent",
    },
    {
      id: "content",
      label: "Line items",
      x: 0, y: 268, w: 900, h: 380,
      grows: true,
      background: "transparent",
    },
    {
      id: "statusbar",
      label: "Status bar",
      x: 0, y: 660, w: 900, h: 22,
      locked: true,
      background: "transparent",
    },
  ],
}

// ─────────────────────────────────────────────────────
// FIORI 3 / HORIZON
// ─────────────────────────────────────────────────────

export const FIORI_LIST_REPORT: Floorplan = {
  id: "ListReport",
  label: "List report",
  version: "fiori3",
  description: "Search + filter bar on top, results table below",
  canvasW: 1024,
  canvasH: 768,
  regions: [
    {
      id: "header",
      label: "Shell bar",
      x: 0, y: 0, w: 1024, h: 44,
      locked: true,
      background: "var(--sapShellColor, #354a5e)",
    },
    {
      id: "filter",
      label: "Filter bar",
      x: 0, y: 44, w: 1024, h: 180,
      minH: 100,
      grows: true,
      background: "#ffffff",
    },
    {
      id: "content",
      label: "Table area",
      x: 0, y: 224, w: 1024, h: 504,
      grows: true,
      background: "#f5f6f7",
    },
  ],
}

export const FIORI_OBJECT_PAGE: Floorplan = {
  id: "ObjectPage",
  label: "Object page",
  version: "fiori3",
  description: "Header info + anchor bar + tabbed sections (VA03, ME23N style)",
  canvasW: 1024,
  canvasH: 900,
  regions: [
    {
      id: "header",
      label: "Shell bar",
      x: 0, y: 0, w: 1024, h: 44,
      locked: true,
      background: "var(--sapShellColor, #354a5e)",
    },
    {
      id: "obj-header",
      label: "Object header",
      x: 0, y: 44, w: 1024, h: 130,
      background: "#ffffff",
    },
    {
      id: "anchor-bar",
      label: "Section anchor bar",
      x: 0, y: 174, w: 1024, h: 44,
      locked: true,
      background: "#ffffff",
    },
    {
      id: "content",
      label: "Page content / sections",
      x: 0, y: 218, w: 1024, h: 640,
      grows: true,
      background: "#f5f6f7",
    },
  ],
}

export const FIORI_WORKLIST: Floorplan = {
  id: "Worklist",
  label: "Worklist",
  version: "fiori3",
  description: "Simple list without filter bar — inbox / task list style",
  canvasW: 1024,
  canvasH: 768,
  regions: [
    {
      id: "header",
      label: "Shell bar",
      x: 0, y: 0, w: 1024, h: 44,
      locked: true,
    },
    {
      id: "toolbar",
      label: "Table toolbar",
      x: 0, y: 44, w: 1024, h: 52,
      background: "#ffffff",
    },
    {
      id: "content",
      label: "List / table",
      x: 0, y: 96, w: 1024, h: 672,
      grows: true,
      background: "#f5f6f7",
    },
  ],
}

export const FIORI_OVERVIEW: Floorplan = {
  id: "OverviewPage",
  label: "Overview page",
  version: "fiori3",
  description: "Dashboard with multiple cards — home screen / launchpad style",
  canvasW: 1200,
  canvasH: 900,
  regions: [
    {
      id: "header",
      label: "Shell bar",
      x: 0, y: 0, w: 1200, h: 44,
      locked: true,
    },
    {
      id: "content",
      label: "Card area",
      x: 0, y: 44, w: 1200, h: 856,
      grows: true,
      background: "#f5f6f7",
    },
  ],
}

// ─────────────────────────────────────────────────────
// Registry
// ─────────────────────────────────────────────────────

export const ALL_FLOORPLANS: Floorplan[] = [
  CLASSIC_SELECTION_ALV,
  CLASSIC_DIALOG,
  CLASSIC_DOCUMENT,
  // Fiori 3 and Horizon share the same floorplans (theme changes via CSS)
  { ...FIORI_LIST_REPORT,  version: "fiori3" },
  { ...FIORI_OBJECT_PAGE,  version: "fiori3" },
  { ...FIORI_WORKLIST,     version: "fiori3" },
  { ...FIORI_OVERVIEW,     version: "fiori3" },
  { ...FIORI_LIST_REPORT,  id: "ListReport",    version: "horizon" },
  { ...FIORI_OBJECT_PAGE,  id: "ObjectPage",    version: "horizon" },
  { ...FIORI_WORKLIST,     id: "Worklist",      version: "horizon" },
  { ...FIORI_OVERVIEW,     id: "OverviewPage",  version: "horizon" },
]

export function getFloorplansByVersion(version: UIVersion): Floorplan[] {
  return ALL_FLOORPLANS.filter(f => f.version === version)
}

export function getFloorplan(id: string, version: UIVersion): Floorplan | undefined {
  return ALL_FLOORPLANS.find(f => f.id === id && f.version === version)
}

export function getRegion(floorplan: Floorplan, regionId: string): Region | undefined {
  return floorplan.regions.find(r => r.id === regionId)
}
