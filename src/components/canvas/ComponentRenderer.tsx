import type { CanvasComponent } from "../../stores/canvasStore"

function parseOData(text: string | null | undefined) {
  if (typeof text !== 'string') return text || "";
  if (text.startsWith('{') && text.endsWith('}')) {
     return <span className="inline-block text-[10px] bg-orange-100 text-orange-800 border border-orange-300 px-1 rounded shadow-sm font-mono tracking-tight leading-tight align-middle">{text}</span>
  }
  return text;
}

export default function ComponentRenderer({ component }: { component: CanvasComponent }) {
  const { type, slots, props } = component

  // ─────────────────────────────────────────
  // SAP SIGNATURE DESIGN (Newer Classic GUI)
  // ─────────────────────────────────────────
  if (type === "classic-group-box") {
    return (
      <div className="w-full h-full relative font-sans text-sm">
        {/* Soft blue border for group boxes */}
        <div className="absolute inset-x-0 top-3 bottom-0 border border-[#b7c3d0] bg-[#e5ecf3] pointer-events-none z-0" />
        <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-[#f2f5f9] to-[#d9e3ed] border-b border-[#b7c3d0] flex items-center px-2 z-10" style={{ width: "calc(100% - 2px)", marginLeft: "1px", marginTop: "13px" }}>
           <span className="text-black font-semibold text-[13px]">{slots.label || "Group Box"}</span>
        </div>
      </div>
    )
  }
  if (type === "param-input" || type === "select-option") {
    const isReq = props.required
    return (
      <div className="flex w-full h-full items-center text-[12px] text-black font-sans z-20">
        <span className="w-36 shrink-0 truncate font-normal pointer-events-none">{slots.label}</span>
        
        <div className="flex items-center space-x-2">
           <div className={`flex h-[22px] w-40 border ${isReq ? "bg-[#fff8c6] border-red-500" : "bg-white border-[#b7c3d0]"} overflow-hidden shadow-inner`}>
             <span className="px-1 w-full truncate leading-[20px] select-none text-[#333]">
               {slots.value || slots.placeholder}
             </span>
             {(props.hasF4 || type === "select-option") && (
               <div className="w-5 h-full bg-gradient-to-b from-[#fae298] to-[#f4c84a] border-l border-[#cdb251] flex items-center justify-center cursor-default hover:brightness-110">
                 <span className="text-[10px] pointer-events-none mb-px">❏</span>
               </div>
             )}
           </div>
           
           {type === "select-option" && (
             <>
               <span className="px-2 pointer-events-none text-[11px]">to</span>
               <div className={`flex h-[22px] w-40 border border-[#b7c3d0] bg-white overflow-hidden shadow-inner`}>
                 <span className="px-1 w-full truncate leading-[20px] text-[#333]" />
                 <div className="w-5 h-full bg-[#e8eef4] border-l border-[#b7c3d0] flex items-center justify-center cursor-default hover:bg-[#dce4ec]">
                   <span className="text-[10px] pointer-events-none text-[#003366] font-bold">⇨</span>
                 </div>
               </div>
             </>
           )}
        </div>
      </div>
    )
  }
  if (type === "alv-grid") {
    let cols: any[] = []
    try { cols = typeof props.columns === "string" ? JSON.parse(props.columns) : [] } catch { 
      try { cols = typeof slots.columns === "string" ? JSON.parse(slots.columns) : [] } catch {}
    }
    if (!Array.isArray(cols)) cols = [{ name: "Column 1" }, { name: "Column 2" }]

    let mockData: any[] = []
    try { mockData = typeof slots.mockData === "string" ? JSON.parse(slots.mockData) : [] } catch {}
    const displayRows = mockData.length > 0 ? mockData : Array(5).fill(null).map((_, i) => Array(cols.length).fill(`Data ${i+1}`))

    return (
      <div className="w-full h-full border border-[#b7c3d0] bg-[#e5ecf3] flex flex-col text-[12px] text-black shadow-sm font-sans z-20 overflow-hidden">
        <div className="bg-[#dce4ec] border-b border-[#b7c3d0] flex items-center px-1 h-7 text-[#003366] font-semibold text-[13px] shrink-0">
          <span className="pl-2">{slots.title || "Output Data"}</span>
        </div>
        <div className="flex border-b border-[#b7c3d0] bg-[#f2f5f9] h-[26px] items-center shrink-0 w-max min-w-full">
          <div className="w-8 border-r border-[#b7c3d0] flex-shrink-0 bg-[#e8eef4] h-full" />
          {cols.map((c: any, i) => (
            <div key={i} className="flex-1 min-w-[100px] border-r border-[#b7c3d0] px-2 h-full flex items-center font-semibold text-[#003366]">
              {c.name || c.header || c}
            </div>
          ))}
        </div>
        <div className="flex-1 bg-white relative overflow-auto flex flex-col isolate">
          {displayRows.map((rowVals, rowIdx) => (
             <div key={rowIdx} className={`flex h-[22px] min-h-[22px] items-center border-b border-[#e5ecf3] w-max min-w-full shrink-0 ${rowIdx % 2 === 0 ? "bg-[#f2f5f9]" : "bg-white"}`}>
               <div className="w-8 h-full border-r border-[#b7c3d0] bg-[#e8eef4] flex-shrink-0" />
               {cols.map((_: any, i: number) => (
                 <div key={i} className="flex-1 min-w-[100px] px-2 text-[#333] border-r border-[#e5ecf3] truncate h-full flex items-center pointer-events-none">
                    {rowVals[i] !== undefined ? rowVals[i] : ""}
                 </div>
               ))}
             </div>
          ))}
        </div>
      </div>
    )
  }
  if (type === "classic-radio-button") {
    return (
      <div className="flex items-center space-x-1.5 text-[13px] text-black pointer-events-none font-sans z-20">
        <input type="radio" checked={!!props.selected} readOnly className="w-3.5 h-3.5 outline-none accent-[#003366]" />
        <span>{slots.label || "Radio Option"}</span>
      </div>
    )
  }
  if (type === "classic-checkbox") {
    return (
      <div className="flex items-center space-x-1.5 text-[13px] text-black pointer-events-none font-sans z-20">
        <input type="checkbox" checked={!!props.checked} readOnly className="w-3.5 h-3.5 rounded-sm outline-none border-[#b7c3d0] accent-[#003366]" />
        <span>{slots.label || "Checkbox"}</span>
      </div>
    )
  }
  if (type === "classic-pushbutton") {
    return (
      <button className="w-full h-full bg-gradient-to-b from-[#f8fafc] to-[#e8eef4] border border-[#b7c3d0] rounded shadow-sm text-black text-[13px] pointer-events-none flex items-center justify-center hover:brightness-95 font-sans z-20">
        {slots.icon && <span className="mr-1.5 text-[#003366]">{slots.icon}</span>}
        {slots.label || "Execute"}
      </button>
    )
  }
  if (type === "classic-title-band") {
     return (
        <div className="w-full h-full bg-gradient-to-b from-[#eff2f6] to-[#d6e1ed] border-b border-[#b7c3d0] flex items-center px-4 text-black font-bold italic pointer-events-none text-[18px] shadow-sm font-sans z-20">
           {slots.title || "Vendor Line Item Display"}
        </div>
     )
  }

  // ─────────────────────────────────────────
  // EXACT FIORI 3 / HORIZON RECREATIONS
  // ─────────────────────────────────────────
  if (type === "ui5-panel") {
    return (
      <div className="w-full h-full bg-white shadow-sm border border-[#e5e5e5] flex flex-col pointer-events-none rounded-[4px]" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
        <div className="h-12 border-b border-[#e5e5e5] flex items-center px-4 text-[16px] font-bold text-[#32363a]">
          {slots.headerText || "Panel"}
        </div>
        <div className="flex-1 p-4 bg-transparent" />
      </div>
    )
  }
  if (type === "ui5-input" || type === "ui5-select" || type === "ui5-multi-combobox" || type === "ui5-date-picker") {
    return (
      <div className="w-full h-full flex flex-col pointer-events-none" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
        <label className="text-[14px] text-[#6a6d70] mb-1 truncate">{parseOData(slots.label)}</label>
        <div className="flex-1 bg-white border border-[#89919a] rounded-[4px] flex items-center px-2.5 w-full min-h-[36px] shadow-sm">
          <span className="text-[#32363a] text-[14px] truncate flex-1">{parseOData(slots.value) || parseOData(slots.placeholder) || ""}</span>
          {(type === "ui5-select" || type === "ui5-multi-combobox") && (
            <span className="text-[#0854a0] ml-2 text-[10px]">▼</span>
          )}
          {type === "ui5-date-picker" && (
            <span className="text-[#0854a0] ml-2 text-[14px]">📅</span>
          )}
        </div>
      </div>
    )
  }
  if (type === "ui5-text-area") {
    return (
      <div className="w-full h-full flex flex-col pointer-events-none" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
        <label className="text-[14px] text-[#6a6d70] mb-1 truncate">{parseOData(slots.label)}</label>
        <div className="flex-1 bg-white border border-[#89919a] rounded-[4px] p-2.5 w-full shadow-sm">
          <span className="text-[#32363a] text-[14px]">{parseOData(slots.value) || parseOData(slots.placeholder) || "Enter text..."}</span>
        </div>
      </div>
    )
  }
  if (type === "ui5-switch") {
    return (
      <div className="flex w-full h-full items-center text-[14px] pointer-events-none font-sans mt-4" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
          <div className="w-12 h-6 rounded-full bg-[#89919a] flex items-center p-0.5 shadow-inner">
             <div className="w-5 h-5 bg-white rounded-full shadow" />
          </div>
          <span className="ml-3 text-[#32363a]">{parseOData(slots.label)}</span>
      </div>
    )
  }
  if (type === "ui5-segmented-button") {
    let segments: any[] = []
    try { segments = typeof slots.segments === "string" ? JSON.parse(slots.segments) : [] } catch {}
    if (!Array.isArray(segments)) segments = [{ text: "Seg 1" }, { text: "Seg 2" }]
    return (
      <div className="w-full h-full flex items-center pointer-events-none" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
        <div className="flex bg-white rounded border border-[#0854a0] overflow-hidden w-full h-full shadow-sm">
          {segments.map((seg: any, i) => (
             <div key={i} className={`flex-1 flex items-center justify-center text-[14px] font-bold border-r border-[#0854a0] last:border-0 ${seg.pressed ? 'bg-[#0854a0] text-white' : 'text-[#0854a0]'}`}>
               {parseOData(seg.text)}
             </div>
          ))}
        </div>
      </div>
    )
  }
  if (type === "ui5-message-strip") {
    return (
      <div className="w-full h-full bg-[#f4f4fe] border-l-[4px] border-[#0a6ed1] shadow-sm rounded flex items-center px-4 pointer-events-none" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
         <span className="text-[#0a6ed1] mr-3 font-bold text-lg">ℹ</span>
         <span className="text-[14px] text-[#32363a]">{parseOData(slots.text) || "Information message"}</span>
      </div>
    )
  }
  if (type === "ui5-busy-indicator") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center pointer-events-none" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
         <div className="flex space-x-1 mb-2">
            <div className="w-2.5 h-2.5 bg-[#0854a0] rounded-full opacity-30" />
            <div className="w-2.5 h-2.5 bg-[#0854a0] rounded-full opacity-60" />
            <div className="w-2.5 h-2.5 bg-[#0854a0] rounded-full opacity-100" />
         </div>
         <span className="text-[12px] text-[#0854a0] font-bold tracking-wide">{slots.text || "Loading..."}</span>
      </div>
    )
  }
  if (type === "ui5-table") {
    let cols: any[] = []
    try { cols = typeof props.columns === "string" ? JSON.parse(props.columns) : [] } catch { 
      try { cols = typeof slots.columns === "string" ? JSON.parse(slots.columns) : [] } catch {}
    }
    if (!Array.isArray(cols)) cols = [{ name: "Column 1" }, { name: "Column 2" }]

    let mockData: any[] = []
    try { mockData = typeof slots.mockData === "string" ? JSON.parse(slots.mockData) : [] } catch {}
    const displayRows = mockData.length > 0 ? mockData : Array(4).fill(null).map((_, i) => Array(cols.length).fill(`Data Value ${i+1}`))

    return (
      <div className="w-full h-full bg-white rounded-[4px] shadow-md border border-[#e5e5e5] flex flex-col pointer-events-none overflow-hidden" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
        <div className="h-12 border-b border-[#e5e5e5] flex items-center px-4 shrink-0">
          <span className="font-bold text-[#32363a] text-[16px]">{slots.title || "Items"}</span>
          <div className="ml-auto flex space-x-2 text-[#0854a0]">
             <div className="w-8 h-8 rounded border border-transparent hover:bg-gray-100 flex items-center justify-center transition-colors">⚙</div>
             <div className="w-8 h-8 rounded border border-transparent hover:bg-gray-100 flex items-center justify-center transition-colors">▤</div>
          </div>
        </div>
        <div className="flex border-b border-[#e5e5e5] bg-[#f2f2f2] h-10 items-center px-4 shrink-0 w-max min-w-full">
          {cols.map((c: any, i) => (
            <div key={i} className="flex-1 min-w-[100px] text-[14px] font-bold text-[#6a6d70]">
              {c.name || c.header || c}
            </div>
          ))}
        </div>
        <div className="flex-1 overflow-auto flex flex-col bg-white">
          {displayRows.map((rowVals, rowIdx) => (
             <div key={rowIdx} className="flex border-b border-[#f2f2f2] min-h-[44px] items-center px-4 hover:bg-[#f5f6f7] transition-colors w-max min-w-full shrink-0">
               {cols.map((_: any, i: number) => (
                 <div key={i} className="flex-1 min-w-[100px] text-[14px] text-[#32363a] font-normal truncate">
                   {rowVals[i] !== undefined ? rowVals[i] : ""}
                 </div>
               ))}
             </div>
          ))}
        </div>
      </div>
    )
  }
  if (type === "ui5-radio-button" || type === "ui5-checkbox") {
    return (
      <div className="flex items-center space-x-2.5 text-[14px] text-[#32363a] pointer-events-none mt-5" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
        <div className={`w-[22px] h-[22px] flex items-center justify-center border-2 border-[#89919a] bg-white shadow-sm ${type === "ui5-radio-button" ? "rounded-full" : "rounded shadow-inner"}`}>
           {Boolean(props.checked || props.selected) && <span className={`block bg-[#0854a0] ${type === "ui5-radio-button" ? "w-2.5 h-2.5 rounded-full" : "w-3 h-3 rounded-sm"}`}></span>}
        </div>
        <span className="mt-0.5">{parseOData(slots.text) || "Option"}</span>
      </div>
    )
  }
  if (type === "ui5-button") {
    return (
      <button className="w-full h-full rounded-[4px] border border-[#0854a0] bg-white text-[#0854a0] font-bold text-[14px] hover:bg-[#e5f0fa] active:bg-[#cde4f7] flex items-center justify-center shadow-sm pointer-events-none" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
        {parseOData(slots.text) || "Button"}
      </button>
    )
  }
  if (type === "ui5-shellbar") {
    return (
      <div className="w-full h-full bg-[#354a5e] flex items-center px-4 justify-between pointer-events-none text-white shadow-md z-50">
         <div className="flex items-center space-x-3">
           <div className="w-[30px] h-[15px] bg-white rounded-[2px] opacity-80" />
           <span className="font-bold text-[16px]" style={{ fontFamily: "'72', 'Inter', Roboto, sans-serif" }}>
             {slots.primaryTitle || "Application Header"}
           </span>
         </div>
         <div className="flex items-center space-x-5 text-lg">
           <span className="cursor-pointer">🔍</span>
           <span className="cursor-pointer">🔔</span>
           <span className="cursor-pointer bg-white/20 w-8 h-8 rounded-full flex items-center justify-center text-sm">JS</span>
         </div>
      </div>
    )
  }

  // FALLBACK for missing
  return (
    <div className="w-full h-full border border-gray-400 border-dashed bg-white dark:bg-gray-800 flex items-center justify-center text-xs overflow-hidden pointer-events-none">
      {type}
    </div>
  )
}
