import { useProjectStore } from "../../stores/projectStore"

export default function ClassicChrome() {
  const title = useProjectStore(s => s.activeProject?.title) || "SAP Easy Access"
  
  return (
    <div className="w-full h-full flex flex-col font-sans select-none text-[12px]">
      
      {/* 1. Menu Bar */}
      <div className="h-6 flex items-center px-1 border-b border-white bg-[#e0eaf1]">
        <div className="flex space-x-1">
          {["Program", "Edit", "Goto", "System", "Help"].map(m => (
            <div key={m} className="px-2 py-0.5 hover:bg-[#c9dbe7] hover:border hover:border-[#a4b5c2] border border-transparent rounded-sm cursor-default text-black">{m}</div>
          ))}
        </div>
      </div>
      
      {/* 2. Standard Toolbar (Command Field & Standard Buttons) */}
      <div className="h-[28px] flex items-center px-2 bg-gradient-to-b from-[#f5f8fa] to-[#d8e3ed] border-b border-[#a9baca]">
        {/* Enter icon */}
        <div className="w-6 h-6 flex items-center justify-center hover:bg-[#c9dbe7] border border-transparent hover:border-[#a4b5c2] rounded-sm cursor-pointer">
          <div className="w-3.5 h-3.5 rounded-full bg-green-500 flex items-center justify-center shadow-sm">
             <span className="text-[8px] text-white font-bold leading-none select-none">✓</span>
          </div>
        </div>
        
        {/* Command field */}
        <div className="ml-1 flex items-center bg-white border border-[#b7c3d0] h-[22px] w-48 shadow-inner overflow-hidden">
          <input type="text" className="w-full h-full outline-none px-1 text-[12px]" />
          <div className="w-5 h-full bg-[#f2f5f9] border-l border-[#b7c3d0] flex items-center justify-center hover:bg-[#dfe6ed] cursor-pointer">
             <span className="text-[10px] text-[#003366]">▼</span>
          </div>
        </div>
        
        {/* Divider */}
        <div className="w-[1px] h-4 bg-[#a9baca] mx-2 shadow-[1px_0_0_white]" />
        
        {/* Core Buttons: Save, Back, Exit, Cancel */}
        <div className="flex items-center space-x-0.5">
          <ToolButton icon="💾" disabled />
          <div className="w-[1px] h-4 bg-[#a9baca] mx-1 shadow-[1px_0_0_white]" />
          <ToolButton icon="❮" color="text-green-600" title="Back" />
          <ToolButton icon="⇪" color="text-yellow-500" title="Exit" />
          <ToolButton icon="✖" color="text-red-500" title="Cancel" />
          <div className="w-[1px] h-4 bg-[#a9baca] mx-1 shadow-[1px_0_0_white]" />
          <ToolButton icon="🖨️" title="Print" disabled />
          <ToolButton icon="🔍" title="Find" disabled />
        </div>
      </div>
      
      {/* 3. Title Bar */}
      <div className="h-7 w-full flex items-center px-4 bg-gradient-to-r from-[#d9e3ed] via-[#d9e3ed] to-[#eff4f8] shadow-sm">
         <span className="text-[15px] font-bold text-[#003366] drop-shadow-sm font-sans">{title}</span>
      </div>

    </div>
  )
}

function ToolButton({ icon, color = "text-[#333]", disabled = false, title = "" }: { icon: string, color?: string, disabled?: boolean, title?: string }) {
  return (
    <div 
      title={title}
      className={`w-6 h-6 flex items-center justify-center rounded-sm 
      ${disabled ? 'opacity-40 grayscale cursor-default' : 'hover:bg-[#c9dbe7] border border-transparent hover:border-[#a4b5c2] cursor-pointer'}`}
    >
      <span className={`text-[12px] ${color} font-bold select-none`}>{icon}</span>
    </div>
  )
}
