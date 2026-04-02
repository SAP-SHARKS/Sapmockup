import { useCanvasStore } from "../../stores/canvasStore"

export default function PropEditor() {
  const selectedComponent = useCanvasStore(s => s.components.find(c => c.id === s.selectedIds[0]))
  const updateProp = useCanvasStore(s => s.updateProp)

  if (!selectedComponent) return null

  const props = selectedComponent.props

  return (
    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Properties</h3>
      <div className="space-y-3">
        {Object.entries(props).map(([key, value]) => {
          if (typeof value === "boolean") {
            return (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={value} 
                  onChange={e => updateProp(selectedComponent.id, key, e.target.checked)} 
                  className="rounded border-gray-300 dark:border-gray-600"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{key}</span>
              </label>
            )
          } else if (typeof value === "string") {
             return (
               <div key={key}>
                 <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 capitalize">{key}</label>
                 <input 
                   type="text" 
                   value={value} 
                   onChange={e => updateProp(selectedComponent.id, key, e.target.value)} 
                   className="w-full text-sm bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded px-2 py-1 focus:outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200"
                 />
               </div>
             )
          }
          return null
        })}
      </div>
    </div>
  )
}
