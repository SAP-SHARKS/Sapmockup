import { useUIStore } from "../../stores/uiStore"

export default function Grid() {
  const showGrid = useUIStore(s => s.showGrid)

  if (!showGrid) return null

  return (
    <div 
      className="absolute inset-0 pointer-events-none opacity-20"
      style={{
        backgroundImage: "radial-gradient(circle, #000 1px, transparent 1px)",
        backgroundSize: "8px 8px"
      }}
    />
  )
}
