import { useCanvasStore } from "../../stores/canvasStore"
import PositionEditor from "./PositionEditor"
import SlotEditor from "./SlotEditor"
import PropEditor from "./PropEditor"
import { getComponentMeta } from "../../lib/componentRegistry"

export default function PropertiesPanel() {
  const selectedIds = useCanvasStore(s => s.selectedIds)
  const selectedComponent = useCanvasStore(s => s.components.find(c => c.id === s.selectedIds[0]))
  const uiVersion = useCanvasStore(s => s.uiVersion)
  const setUiVersion = useCanvasStore(s => s.setUiVersion)

  return (
    <div className="w-80 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shrink-0 h-full flex flex-col overflow-y-auto">
      <div className="p-4 font-semibold text-gray-800 dark:text-gray-200 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <span>Properties</span>
        {selectedComponent && (
           <span className="text-xs font-normal text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
             {getComponentMeta(selectedComponent.type)?.label || selectedComponent.type}
           </span>
        )}
      </div>

      {!selectedComponent ? (
        <div className="flex-1 p-4 flex flex-col gap-6">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            Select a component on the canvas to view its properties.
          </div>
          
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3">Project Settings</h3>
            <div className="flex flex-col gap-2">
              <label className="text-xs text-gray-500 dark:text-gray-400">UI Theme</label>
              <select 
                className="w-full text-sm px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                value={uiVersion}
                onChange={e => setUiVersion(e.target.value as any)}
              >
                <option value="classic">SAP GUI (Classic)</option>
                <option value="fiori3">Fiori 3 (Horizon)</option>
                <option value="horizon-dark">Fiori 3 (Horizon Dark)</option>
              </select>
              <p className="text-xs text-gray-400 mt-1 leading-tight">
                Warning: Changing themes midway may cause dropped components to visually break if their names drastically differ between themes.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {selectedIds.length > 1 && (
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Alignment</h3>
              <div className="flex gap-2">
                <button onClick={() => useCanvasStore.getState().alignLeft()} className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded">Left Align</button>
                <button onClick={() => useCanvasStore.getState().alignTop()} className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded">Top Align</button>
                <button onClick={() => useCanvasStore.getState().distributeHorizontally()} className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded">Dist. Horiz</button>
              </div>
            </div>
          )}
          <PositionEditor />
          <SlotEditor />
          <PropEditor />
        </>
      )}
    </div>
  )
}
