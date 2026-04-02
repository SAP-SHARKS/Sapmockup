import { useEffect, useRef } from "react"
import { useCanvasStore } from "../../stores/canvasStore"
import { getFloorplan } from "../../lib/floorplans"
import CanvasRegion from "./CanvasRegion"
import Grid from "./Grid"

export default function Canvas() {
  const store = useCanvasStore()
  const floorplanMeta = getFloorplan(store.floorplan, store.uiVersion)
  const containerRef = useRef<HTMLDivElement>(null)

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        return
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault()
        store.removeSelected()
      } else if (e.key === "z" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        if (e.shiftKey) store.redo()
        else store.undo()
      } else if (e.key === "y" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        store.redo()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [store])

  if (!floorplanMeta) {
    return (
      <div className="w-full h-full flex items-center justify-center text-gray-400">
        No floorplan selected. Start a project.
      </div>
    )
  }

  const isClassic = store.uiVersion === "classic"

  return (
    <div 
      ref={containerRef}
      className={`relative overflow-hidden ${isClassic ? "bg-[#e5ecf3] border border-gray-300 shadow-sm" : "bg-white dark:bg-gray-800 shadow-sm border border-gray-300 dark:border-gray-700"}`}
      style={{
        width: floorplanMeta.canvasW,
        height: floorplanMeta.canvasH,
      }}
      onMouseDown={() => store.clearSelection()}
    >
      <Grid />
      {floorplanMeta.regions.map(region => (
        <CanvasRegion key={region.id} region={region} />
      ))}
    </div>
  )
}
