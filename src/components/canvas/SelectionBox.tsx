import { useRef } from "react"
import { useCanvasStore } from "../../stores/canvasStore"

interface Props {
  componentId: string
  w: number
  h: number
}

export default function SelectionBox({ componentId, w, h }: Props) {
  const selectedIds = useCanvasStore(s => s.selectedIds)
  const resizeComponent = useCanvasStore(s => s.resizeComponent)
  const isSelected = selectedIds.includes(componentId)
  
  const startPos = useRef({ x: 0, y: 0, w: 0, h: 0 })

  if (!isSelected) return null

  const handleResizeStart = (e: React.PointerEvent, dir: 'se' | 'e' | 's') => {
    e.stopPropagation()
    e.preventDefault()
    startPos.current = { x: e.clientX, y: e.clientY, w, h }
    
    // Use pointer events for the window listeners to handle drag properly across devices
    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
    
    const snap = (v: number) => Math.round(v / 8) * 8
    
    // Use PointerEvent instead of MouseEvent for the global listeners
    const handleMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startPos.current.x
      const dy = ev.clientY - startPos.current.y
      
      let newW = startPos.current.w
      let newH = startPos.current.h
      
      if (dir.includes('e')) newW = Math.max(16, snap(startPos.current.w + dx))
      if (dir.includes('s')) newH = Math.max(16, snap(startPos.current.h + dy))
      
      resizeComponent(componentId, { w: newW, h: newH })
    }
    
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
  }

  return (
    <div 
      className="absolute top-0 left-0 pointer-events-none border-2 border-blue-500 z-50 group"
      style={{ width: `${w}px`, height: `${h}px` }}
    >
      {/* Right handle */}
      <div 
        className="absolute right-0 top-0 bottom-0 w-2 cursor-e-resize pointer-events-auto bg-transparent hover:bg-blue-500/30"
        onPointerDown={(e) => handleResizeStart(e, 'e')}
        style={{ right: -2 }}
      />
      {/* Bottom handle */}
      <div 
        className="absolute left-0 right-0 bottom-0 h-2 cursor-s-resize pointer-events-auto bg-transparent hover:bg-blue-500/30"
        onPointerDown={(e) => handleResizeStart(e, 's')}
        style={{ bottom: -2 }}
      />
      {/* Corner handle */}
      <div 
        className="absolute right-0 bottom-0 w-3 h-3 bg-blue-500 cursor-se-resize pointer-events-auto rounded-sm opacity-0 group-hover:opacity-100 transition-opacity"
        onPointerDown={(e) => handleResizeStart(e, 'se')}
        style={{ right: -3, bottom: -3 }}
      />
    </div>
  )
}
