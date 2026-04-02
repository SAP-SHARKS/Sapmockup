import { useProjectStore } from "../../stores/projectStore"

export default function ClassicStatusBar() {
  const transaction = useProjectStore(s => s.activeProject?.title?.slice(0, 8)) || "ZPROGRAM"

  return (
    <div className="w-full h-full flex items-center justify-between px-2 bg-gradient-to-b from-[#e5ecf3] to-[#d4d0c8] border-t border-[#a9baca] text-[11px] font-sans text-black select-none pointer-events-none">
      
      {/* Left side message area */}
      <div className="flex items-center space-x-2">
        <div className="w-[12px] h-[12px] bg-green-500 rounded-full border border-gray-400 opacity-80" />
        <span>Ready</span>
      </div>

      {/* Right side system info area */}
      <div className="flex items-center space-x-0 h-full py-0.5">
        <StatusBlock text="000" />
        <StatusBlock text="S4H" />
        <StatusBlock text="OVR" />
        <StatusBlock text={transaction} borderRight={false} />
      </div>
    </div>
  )
}

function StatusBlock({ text, borderRight = true }: { text: string, borderRight?: boolean }) {
  return (
    <div className={`px-3 h-full flex items-center bg-[#dce4ec] shadow-[inset_1px_1px_2px_rgba(255,255,255,0.8),inset_-1px_-1px_2px_rgba(0,0,0,0.1)] ${borderRight ? 'border-r border-[#a9baca]' : ''} border border-transparent`}>
       <span className="text-[#333] tracking-wide">{text}</span>
    </div>
  )
}
