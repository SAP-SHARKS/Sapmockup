import { useState } from "react"
import { useCanvasStore } from "../../stores/canvasStore"

import * as XLSX from "xlsx"

export default function SlotEditor() {
  const selectedComponent = useCanvasStore(s => s.components.find(c => c.id === s.selectedIds[0]))
  const updateSlot = useCanvasStore(s => s.updateSlot)
  const [pasteData, setPasteData] = useState("")

  if (!selectedComponent) return null

  const slots = selectedComponent.slots
  const isTable = selectedComponent.type === 'ui5-table' || selectedComponent.type === 'alv-grid'

  const processTableData = (headers: string[], rows: any[][]) => {
     if (headers.length === 0) return
     const cols = headers.map(h => ({ name: h }))
     updateSlot(selectedComponent.id, "columns", JSON.stringify(cols))
     if (rows.length > 0) {
        updateSlot(selectedComponent.id, "mockData", JSON.stringify(rows))
     }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const buffer = await file.arrayBuffer()
    const wb = XLSX.read(buffer)
    const ws = wb.Sheets[wb.SheetNames[0]]
    const data = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][]
    if (data.length > 0) {
       const headers = (data[0] || []).map(String)
       const rows = data.slice(1)
       processTableData(headers, rows)
       e.target.value = '' // reset
    }
  }

  const handleExcelPaste = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value
    setPasteData(text)
    if (!text.trim()) return

    // Simple TSV parser (Excel copy usually produces tabs)
    const rows = text.split('\n').filter(r => r.trim() !== '')
    if (rows.length === 0) return

    const headers = rows[0].split('\t').map(h => h.trim())
    const rowData = rows.length > 1 ? rows.slice(1).map(r => r.split('\t').map(cell => cell.trim())) : []
    processTableData(headers, rowData)
  }

  return (
    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Content (Slots)</h3>
      
      {isTable && (
         <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 rounded-md shadow-sm">
           <div className="flex justify-between items-center mb-1">
             <label className="block text-xs font-bold text-blue-700 dark:text-blue-400">⚡ Quick Table Setup</label>
             <label className="cursor-pointer bg-white dark:bg-gray-800 text-[10px] px-2 py-0.5 border border-blue-300 dark:border-blue-600 rounded text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition-colors shadow-sm font-bold">
               Upload .XLSX
               <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFileUpload} />
             </label>
           </div>
           <p className="text-[10px] text-blue-600 dark:text-blue-500 mb-2 leading-tight">Paste rows, or upload an Excel file directly to auto-generate columns & mock data!</p>
           <textarea 
             placeholder="Paste copied cells here..." 
             className="w-full text-[11px] bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none h-14 text-gray-700 dark:text-gray-300 transition-all font-mono"
             value={pasteData}
             onChange={handleExcelPaste}
           />
         </div>
      )}

      <div className="space-y-3">
        {Object.entries(slots).map(([key, value]) => (
          <div key={key}>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 capitalize">{key}</label>
            <input 
              type="text" 
              value={value} 
              onChange={e => updateSlot(selectedComponent.id, key, e.target.value)} 
              className="w-full text-sm bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded px-2 py-1 focus:outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
