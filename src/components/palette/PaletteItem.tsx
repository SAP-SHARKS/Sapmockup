import { useDraggable } from "@dnd-kit/core"
import type { ComponentMeta } from "../../lib/componentRegistry"

interface Props {
  component: ComponentMeta
}

export default function PaletteItem({ component }: Props) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${component.type}`,
    data: {
      isPaletteItem: true,
      type: component.type,
      size: component.defaultSize,
      meta: component,
    },
  })

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`flex items-center gap-3 p-2 rounded cursor-grab hover:bg-gray-100 dark:hover:bg-gray-700 select-none ${isDragging ? "opacity-50" : ""}`}
    >
      <div className="w-8 h-8 flex items-center justify-center bg-gray-200 dark:bg-gray-600 rounded text-lg">
        {component.icon}
      </div>
      <div>
        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">{component.label}</div>
      </div>
    </div>
  )
}
