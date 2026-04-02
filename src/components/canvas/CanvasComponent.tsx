import { useDraggable } from "@dnd-kit/core"
import { useCanvasStore } from "../../stores/canvasStore"
import SelectionBox from "./SelectionBox"
import ComponentRenderer from "./ComponentRenderer"
import type { CanvasComponent as ComponentType } from "../../stores/canvasStore"

interface Props {
  component: ComponentType
}

export default function CanvasComponent({ component }: Props) {
  const selectComponent = useCanvasStore(s => s.selectComponent)

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: component.id,
    data: component,
  })

  // Temporary inline style to override position while dragging.
  const style: React.CSSProperties = {
    position: "absolute",
    left: `${component.position.x}px`,
    top: `${component.position.y}px`,
    zIndex: isDragging ? 9999 : component.zIndex,
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    width: `${component.size.w}px`,
    height: `${component.size.h}px`,
    opacity: isDragging ? 0.8 : 1,
    cursor: isDragging ? "grabbing" : "grab",
  }

  // Rendering placeholder for the renderer layer (since we haven't built sap-classic/sap-fiori3 yet)
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onMouseDown={(e) => {
         e.stopPropagation()
         selectComponent(component.id, e.shiftKey)
      }}
    >
      <SelectionBox componentId={component.id} w={component.size.w} h={component.size.h} />
      <ComponentRenderer component={component} />
    </div>
  )
}
