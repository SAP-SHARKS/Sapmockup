import { useState } from "react"
import type { ComponentMeta } from "../../lib/componentRegistry"
import PaletteItem from "./PaletteItem"

interface Props {
  title: string
  items: ComponentMeta[]
}

export default function PaletteSection({ title, items }: Props) {
  const [isOpen, setIsOpen] = useState(true)

  if (items.length === 0) return null

  return (
    <div className="mb-2">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300"
      >
        <span>{title}</span>
        <span className="text-gray-400">{isOpen ? "▼" : "▶"}</span>
      </button>
      
      {isOpen && (
        <div className="p-2 space-y-1">
          {items.map(comp => (
            <PaletteItem key={comp.type} component={comp} />
          ))}
        </div>
      )}
    </div>
  )
}
