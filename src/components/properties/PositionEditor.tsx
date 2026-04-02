import { useCanvasStore } from "../../stores/canvasStore"

export default function PositionEditor() {
  const selectedComponent = useCanvasStore(s => s.components.find(c => c.id === s.selectedIds[0]))
  const moveComponent = useCanvasStore(s => s.moveComponent)
  const resizeComponent = useCanvasStore(s => s.resizeComponent)

  if (!selectedComponent) return null

  const { position, size } = selectedComponent

  const handleUpdate = (axis: "x" | "y", val: string) => {
    const num = parseInt(val, 10)
    if (isNaN(num)) return
    moveComponent(selectedComponent.id, { ...position, [axis]: num })
  }

  const handleResize = (dim: "w" | "h", val: string) => {
    const num = parseInt(val, 10)
    if (isNaN(num)) return
    resizeComponent(selectedComponent.id, { ...size, [dim]: num })
  }

  return (
    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Position & Size</h3>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex items-center gap-2">
          <span className="text-sm text-gray-400 w-4">X</span>
          <input 
            type="number" 
            value={position.x} 
            onChange={e => handleUpdate("x", e.target.value)} 
            className="w-full text-sm bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-sm text-gray-400 w-4">Y</span>
          <input 
            type="number" 
            value={position.y} 
            onChange={e => handleUpdate("y", e.target.value)} 
            className="w-full text-sm bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex items-center gap-2 mt-2">
          <span className="text-sm text-gray-400 w-4">W</span>
          <input 
            type="number" 
            value={size.w} 
            onChange={e => handleResize("w", e.target.value)} 
            className="w-full text-sm bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded px-2 py-1"
          />
        </label>
        <label className="flex items-center gap-2 mt-2">
          <span className="text-sm text-gray-400 w-4">H</span>
          <input 
            type="number" 
            value={size.h} 
            onChange={e => handleResize("h", e.target.value)} 
            className="w-full text-sm bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded px-2 py-1"
          />
        </label>
      </div>
    </div>
  )
}
