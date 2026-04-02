import { useDroppable } from "@dnd-kit/core"
import { useCanvasStore } from "../../stores/canvasStore"
import CanvasComponent from "./CanvasComponent"
import type { Region } from "../../lib/floorplans"
import ClassicChrome from "../sap-classic/ClassicChrome"
import ClassicStatusBar from "../sap-classic/ClassicStatusBar"

interface Props {
  region: Region
}

export default function CanvasRegion({ region }: Props) {
  const { setNodeRef } = useDroppable({
    id: region.id,
    data: region,
  })

  // get all components in this region
  const components = useCanvasStore(s => s.components)
  const regionComponents = components.filter(c => c.regionId === region.id)

  // Determine dynamic styles
  const style = {
    left: `${region.x}px`,
    top: `${region.y}px`,
    width: `${region.w}px`,
    height: `${region.h}px`,
    backgroundColor: region.background || "transparent",
  }

  // If locked, it acts like a non-droppable region that just shows background.
  // Actually, we can just skip setNodeRef if locked.
  
  const uiVersion = useCanvasStore(s => s.uiVersion)

  // Special structural regions for classic SAP GUI
  if (uiVersion === "classic" && region.id === "chrome") {
    return (
      <div className="absolute pointer-events-none z-0 overflow-hidden" style={style}>
        <ClassicChrome />
      </div>
    )
  }
  
  if (uiVersion === "classic" && region.id === "statusbar") {
    return (
      <div className="absolute pointer-events-none z-0 overflow-hidden" style={style}>
        <ClassicStatusBar />
      </div>
    )
  }

  return (
    <div
      ref={region.locked ? undefined : setNodeRef}
      className={`absolute ${region.locked ? "pointer-events-none" : ""}`}
      style={style}
    >
      {regionComponents.map(comp => (
        <CanvasComponent key={comp.id} component={comp} />
      ))}
    </div>
  )
}
