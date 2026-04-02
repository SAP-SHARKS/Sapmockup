import type { SpecJSON } from "./interviewAgent"
import type { CanvasComponent } from "../stores/canvasStore"


export const slotFillerAgent = {
  mapSpecToComponents: (spec: SpecJSON): Omit<CanvasComponent, "id" | "zIndex">[] => {
    const components: Omit<CanvasComponent, "id" | "zIndex">[] = []
    const isFiori = spec.ui_version === "fiori3" || spec.ui_version === "horizon"
    
    // Y-offset tracker for the selection screen
    let yOffset = 20

    // Add Selection fields
    if (spec.selection_fields && spec.selection_fields.length > 0) {
      const regionId = isFiori ? "filter" : (spec.floorplan === "SelectionScreen+ALV" ? "content" : "header")

      // Add a group box header (Fiori uses Panel, Classic uses Group Box)
      components.push({
        type: isFiori ? "ui5-panel" : "classic-group-box",
        version: spec.ui_version,
        regionId,
        position: { x: 20, y: yOffset },
        size: { w: 600, h: 200 },
        slots: isFiori ? { headerText: "Selection Criteria" } : { label: "Selection Criteria" },
        props: {}
      })
      yOffset += 40

      spec.selection_fields.forEach((field) => {
        let compType = ""
        if (isFiori) {
          compType = field.type === "select-options" ? "ui5-select" : "ui5-input"
        } else {
          compType = field.type === "select-options" ? "select-option" : "param-input"
        }

        components.push({
          type: compType,
          version: spec.ui_version,
          regionId,
          position: { x: 40, y: yOffset },
          size: { w: compType.includes("select") ? 480 : 300, h: 40 },
          slots: { label: field.label, tooltip: field.sap_field },
          props: { required: field.required }
        })
        yOffset += 50
      })
    }

    // Add Output ALV if applicable
    if (spec.output_format === "alv" || spec.output_columns?.length > 0) {
      components.push({
        type: isFiori ? "ui5-table" : "alv-grid",
        version: spec.ui_version,
        regionId: "content",
        position: { x: 20, y: isFiori ? 20 : Math.max(yOffset + 20, 300) },
        size: { w: 800, h: 400 },
        slots: { title: "Output Data" },
        props: {
          columns: isFiori ? JSON.stringify(spec.output_columns.map(c => ({ name: c.label, minWidth: "100" }))) : spec.output_columns.map(c => c.label).join(", ")
        }
      })
    }

    return components
  }
}
