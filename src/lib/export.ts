/**
 * Export Agent — all export functions are pure, read-only, no state mutations.
 */

import type { CanvasState } from "../stores/canvasStore"

// ─────────────────────────────────────────────────────
// PNG Export
// ─────────────────────────────────────────────────────

export async function exportToPNG(canvasEl: HTMLElement, filename = "sap-mockup"): Promise<void> {
  const { default: html2canvas } = await import("html2canvas")
  const canvas = await html2canvas(canvasEl, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff",
    logging: false,
  })
  const url = canvas.toDataURL("image/png")
  downloadURL(url, `${filename}.png`)
}

// ─────────────────────────────────────────────────────
// PDF Export
// ─────────────────────────────────────────────────────

export async function exportToPDF(canvasEl: HTMLElement, filename = "sap-mockup"): Promise<void> {
  const { default: html2canvas } = await import("html2canvas")
  const { jsPDF } = await import("jspdf")

  const canvas = await html2canvas(canvasEl, { scale: 2, backgroundColor: "#ffffff", logging: false })
  const imgData = canvas.toDataURL("image/png")

  const pdf = new jsPDF({
    orientation: canvas.width > canvas.height ? "landscape" : "portrait",
    unit: "px",
    format: [canvas.width / 2, canvas.height / 2],
  })

  pdf.addImage(imgData, "PNG", 0, 0, canvas.width / 2, canvas.height / 2)
  pdf.save(`${filename}.pdf`)
}

// ─────────────────────────────────────────────────────
// Thumbnail (for project cards)
// ─────────────────────────────────────────────────────

export async function captureThumbnail(canvasEl: HTMLElement): Promise<string> {
  const { default: html2canvas } = await import("html2canvas")
  const canvas = await html2canvas(canvasEl, {
    scale: 0.5,
    backgroundColor: "#ffffff",
    logging: false,
    width: 400,
    height: 240,
  })
  return canvas.toDataURL("image/png")
}

// ─────────────────────────────────────────────────────
// JSON Export / Import
// ─────────────────────────────────────────────────────

export function exportToJSON(state: CanvasState, filename = "sap-mockup"): void {
  const payload = {
    version: "1.0",
    exported_at: new Date().toISOString(),
    canvas: state,
  }
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  downloadURL(url, `${filename}.json`)
  URL.revokeObjectURL(url)
}

export function parseImportedJSON(json: string): CanvasState | null {
  try {
    const parsed = JSON.parse(json)
    if (parsed.version && parsed.canvas) {
      return parsed.canvas as CanvasState
    }
    // Also accept raw CanvasState
    if (parsed.uiVersion && parsed.components) {
      return parsed as CanvasState
    }
    return null
  } catch {
    return null
  }
}

// ─────────────────────────────────────────────────────
// Shareable Link
// ─────────────────────────────────────────────────────

export function encodeShareableState(state: CanvasState): string {
  const json = JSON.stringify(state)
  // Base64 encode (URL-safe)
  const encoded = btoa(encodeURIComponent(json))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "")
  return encoded
}

export function decodeShareableState(encoded: string): CanvasState | null {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/")
    const json = decodeURIComponent(atob(padded))
    return JSON.parse(json) as CanvasState
  } catch {
    return null
  }
}

export function buildShareableURL(state: CanvasState): string {
  const encoded = encodeShareableState(state)
  const base = window.location.origin
  return `${base}/preview?s=${encoded}`
}

export function copyShareableLink(state: CanvasState): Promise<void> {
  const url = buildShareableURL(state)
  return navigator.clipboard.writeText(url)
}

// ─────────────────────────────────────────────────────
// Helper
// ─────────────────────────────────────────────────────

function downloadURL(url: string, filename: string): void {
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
}
