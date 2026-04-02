import { useMemo, useState } from "react"
import { useCanvasStore } from "../../stores/canvasStore"
import { getComponentsByCategory } from "../../lib/componentRegistry"
import PaletteSection from "./PaletteSection"

export default function Palette() {
  const uiVersion = useCanvasStore(s => s.uiVersion)
  const [search, setSearch] = useState("")

  const grouped = useMemo(() => {
    const rawGrouped = getComponentsByCategory(uiVersion)
    if (!search) return rawGrouped

    const s = search.toLowerCase()
    const filtered: typeof rawGrouped = {}
    
    for (const [cat, items] of Object.entries(rawGrouped)) {
      const match = items.filter(i => i.label.toLowerCase().includes(s) || i.type.toLowerCase().includes(s))
      if (match.length > 0) filtered[cat] = match
    }
    return filtered
  }, [uiVersion, search])

  return (
    <div className="w-64 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shrink-0 flex flex-col h-full">
      <div className="p-4 font-semibold text-gray-700 dark:text-gray-200 border-b border-gray-200 dark:border-gray-700 flex flex-col gap-2">
        <span>Components</span>
        <input 
          type="text" 
          placeholder="Search..." 
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full text-sm px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200"
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        {Object.entries(grouped).map(([category, items]) => (
          <PaletteSection key={category} title={category} items={items} />
        ))}
      </div>
    </div>
  )
}
