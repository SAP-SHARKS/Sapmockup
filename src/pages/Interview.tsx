import { useState, useEffect, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useProjectStore } from "../stores/projectStore"
import { useCanvasStore } from "../stores/canvasStore"
import { interviewAgent, Message } from "../agents/interviewAgent"
import { slotFillerAgent } from "../agents/slotFillerAgent"

export default function Interview() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const fetchProject = useProjectStore(s => s.fetchProject)
  const saveSpec = useProjectStore(s => s.saveSpec)
  const loadComponents = useCanvasStore(s => s.loadComponents)
  const initCanvas = useCanvasStore(s => s.init)
  const store = useCanvasStore()

  const [history, setHistory] = useState<Message[]>([
    { role: "assistant", content: "Hi! I'm your SAP Functional AI. Tell me about the program or report you want to build." }
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [finalSpec, setFinalSpec] = useState<any>(null)

  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (projectId) {
       fetchProject(projectId).then(project => {
         if (project) {
           initCanvas(project.id, project.ui_version, project.floorplan)
         }
       })
    }
  }, [projectId, fetchProject, initCanvas])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [history])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMsg: Message = { role: "user", content: input }
    const newHistory = [...history, userMsg]
    setHistory(newHistory)
    setInput("")
    setLoading(true)

    try {
      const res = await interviewAgent.sendMessage(newHistory)
      setHistory([...newHistory, { role: "assistant", content: res.reply }])
      
      if (res.isComplete && res.spec) {
        setIsReady(true)
        setFinalSpec(res.spec)
      }
    } catch (e) {
      setHistory([...newHistory, { role: "assistant", content: "Sorry, I had trouble reaching the server." }])
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async () => {
    if (!finalSpec || !projectId) return

    await saveSpec(projectId, finalSpec)

    const canvasComps = slotFillerAgent.mapSpecToComponents({
        ...finalSpec,
        ui_version: store.uiVersion || "classic"
    })
    
    let z = store.maxZIndex() + 1
    const finalComps = canvasComps.map(c => ({
       ...c,
       id: `ai_${Math.random().toString(36).substr(2, 6)}`,
       zIndex: z++
    }))

    const canvasStateToSave = {
      projectId,
      uiVersion: store.uiVersion,
      floorplan: store.floorplan,
      components: finalComps,
      history: [],
      future: [],
      selectedIds: []
    }

    await useProjectStore.getState().saveCanvas(projectId, canvasStateToSave)
    loadComponents(finalComps)
    navigate(`/builder/${projectId}`)
  }

  // Classic SAP button style
  const SapButton = ({ onClick, children, disabled, primary }: any) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        px-3 py-1 flex items-center justify-center text-xs whitespace-nowrap outline-none
        border-t border-l border-b border-r
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#E5E5E5] active:bg-[#D4D4D4] cursor-pointer'}
        ${primary 
          ? 'bg-[#E5E9EC] border-t-white border-l-white border-b-[#888888] border-r-[#888888]' 
          : 'bg-[#F2F2F2] border-t-[#FFFFFF] border-l-[#FFFFFF] border-b-[#A0A0A0] border-r-[#A0A0A0]'}
        text-black font-sans
      `}
      style={{
        boxShadow: primary ? 'inset 1px 1px 0px white, inset -1px -1px 0px #A0A0A0' : 'none'
      }}
    >
      {children}
    </button>
  );

  return (
    <div className="flex flex-col h-screen bg-[#F0F0F0] font-sans overflow-hidden text-sm select-none">
      {/* 1. Window Chrome Title Bar */}
      <div className="h-7 bg-gradient-to-b from-[#6086C2] to-[#365A98] flex items-center justify-between px-2 text-white">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-white/20 rounded-sm"></div>
          <span className="font-semibold text-xs tracking-wide">SpecForge AI Interview - SAP Logon</span>
        </div>
        <div className="flex gap-2">
          <div className="w-4 h-4 border border-white/50 flex items-center justify-center cursor-pointer hover:bg-white/10">_</div>
          <div className="w-4 h-4 border border-white/50 flex items-center justify-center cursor-pointer hover:bg-white/10">□</div>
          <div className="w-4 h-4 border border-white/50 flex items-center justify-center cursor-pointer hover:bg-red-500 hover:border-transparent">✕</div>
        </div>
      </div>

      {/* 2. Menu Bar */}
      <div className="flex h-6 bg-[#E8E8E8] items-center px-2 text-xs gap-4 border-b border-[#D0D0D0]">
        <div className="cursor-pointer hover:bg-[#D0D0D0] px-1">Interview</div>
        <div className="cursor-pointer hover:bg-[#D0D0D0] px-1">Edit</div>
        <div className="cursor-pointer hover:bg-[#D0D0D0] px-1">Goto</div>
        <div className="cursor-pointer hover:bg-[#D0D0D0] px-1">System</div>
        <div className="cursor-pointer hover:bg-[#D0D0D0] px-1">Help</div>
      </div>

      {/* 3. Standard Toolbar */}
      <div className="flex h-9 bg-[#F0F0F0] items-center px-2 border-b border-[#C0C0C0] gap-2">
        <div className="flex border-2 border-green-600 bg-white items-center px-1 rounded-sm cursor-pointer hover:bg-green-50" onClick={handleSend}>
          <span className="text-green-600 font-bold text-lg leading-none">✓</span>
        </div>
        <div className="w-64 h-6 bg-white border border-[#999999] px-2 flex items-center text-xs text-gray-500 inset-shadow">
          /n Z_SPEC
        </div>
        <div className="h-6 w-px bg-[#C0C0C0] mx-1"></div>
        <div className="flex gap-1">
          <button className="w-7 h-7 bg-[#E8E8E8] border border-[#B0B0B0] hover:bg-[#D0D0D0] flex items-center justify-center text-green-700 font-bold rounded-sm">◄</button>
          <button className="w-7 h-7 bg-[#E8E8E8] border border-[#B0B0B0] hover:bg-[#D0D0D0] flex items-center justify-center text-blue-700 font-bold rounded-sm">▲</button>
          <button className="w-7 h-7 bg-[#E8E8E8] border border-[#B0B0B0] hover:bg-[#D0D0D0] flex items-center justify-center text-red-700 font-bold rounded-sm">✕</button>
        </div>
        <div className="h-6 w-px bg-[#C0C0C0] mx-1"></div>
        <div className="flex gap-1">
          <button className="w-7 h-7 bg-[#E8E8E8] border border-[#B0B0B0] hover:bg-[#D0D0D0] flex items-center justify-center rounded-sm">⎙</button>
          <button className="w-7 h-7 bg-[#E8E8E8] border border-[#B0B0B0] hover:bg-[#D0D0D0] flex items-center justify-center rounded-sm">🔍</button>
        </div>
      </div>

      {/* 4. Title Bar */}
      <div className="h-8 bg-[#D5E1F2] border-b border-[#A6B2C5] flex items-center px-4 font-bold text-[#1C3E7B]">
        AI Functional Consultant: Requirements Gathering
      </div>

      {/* 5. Application Toolbar */}
      <div className="flex h-8 bg-[#F0F0F0] items-center px-2 border-b border-[#C0C0C0] gap-2">
        <SapButton onClick={() => setInput("Build a vendor payment history report for finance")}>
          <span className="text-blue-600 mr-1">📄</span> Vendor Payment Report
        </SapButton>
        <SapButton onClick={() => setInput("Create a data entry screen to upload cost center budgets")}>
          <span className="text-orange-500 mr-1">📊</span> Cost Center Budget
        </SapButton>
        <SapButton onClick={() => setInput("I need an employee list with department and salary ALV")}>
          <span className="text-purple-600 mr-1">👥</span> Employee ALV
        </SapButton>
      </div>

      {/* 6. Main Content Area */}
      <div className="flex-1 p-4 bg-[#F0F0F0] overflow-hidden flex flex-col">
        <div className="flex-1 bg-white border-2 border-[#A0A0A0] shadow-[inset_1px_1px_3px_rgba(0,0,0,0.1)] flex flex-col overflow-hidden">
          
          {/* Chat History Area (looks like a text editor or ALV grid) */}
          <div className="flex-1 overflow-y-auto p-4 bg-white font-mono text-sm leading-relaxed" style={{ background: 'repeating-linear-gradient(#ffffff, #ffffff 23px, #f5f5f5 24px, #f5f5f5 48px)' }}>
            {history.map((msg, i) => (
              <div key={i} className={`flex mb-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] border ${
                  msg.role === "user" 
                    ? "bg-[#E3F2FD] border-[#90CAF9] text-black" 
                    : "bg-[#F8F9FA] border-[#D0D0D0] text-black"
                } p-2 shadow-sm rounded-sm`}>
                  <div className="text-[10px] text-gray-500 font-sans mb-1 font-bold border-b border-gray-200 pb-1">
                    {msg.role === "user" ? "USER_INPUT" : "SAP_AI_CONSULTANT"}
                  </div>
                  <div>{msg.content}</div>
                </div>
              </div>
            ))}
            {loading && (
               <div className="flex justify-start mb-4">
                 <div className="bg-[#FFF9C4] border border-[#FFF59D] text-black p-2 shadow-sm rounded-sm font-sans flex items-center gap-2">
                   <div className="animate-spin h-3 w-3 border-2 border-black border-t-transparent rounded-full"></div>
                   Processing...
                 </div>
               </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input Area */}
          <div className="h-32 bg-[#E8E8E8] border-t border-[#A0A0A0] p-2 flex flex-col gap-2">
            {isReady ? (
              <div className="flex-1 flex flex-col items-center justify-center bg-green-50 border border-green-300 rounded-sm">
                <div className="text-green-700 font-bold mb-2">✅ Requirements Complete</div>
                <SapButton primary onClick={handleGenerate}>
                  Generate Mockup &gt;&gt;
                </SapButton>
              </div>
            ) : (
              <>
                <div className="text-xs text-black font-semibold">Command Input</div>
                <div className="flex flex-1 gap-2">
                  <textarea 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    className="flex-1 border-2 border-[#A0A0A0] shadow-inner p-2 resize-none outline-none font-mono text-sm"
                    placeholder="Enter requirements here..."
                    autoFocus
                  />
                  <div className="w-24 flex flex-col gap-1">
                    <SapButton primary onClick={handleSend} disabled={loading || !input.trim()}>
                      Execute (F8)
                    </SapButton>
                    <SapButton onClick={() => setInput("")}>
                      Clear
                    </SapButton>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 7. Bottom Status Bar */}
      <div className="h-6 bg-[#E8E8E8] border-t border-[#D0D0D0] flex items-center justify-between px-2 text-xs text-black font-sans">
        <div className="flex items-center gap-2">
          {isReady ? (
             <span className="text-green-700 font-bold flex items-center gap-1"><span className="w-3 h-3 bg-green-500 rounded-full border border-green-700 inline-block"></span> Status: Ready</span>
          ) : (
            <span className="text-blue-700 flex items-center gap-1"><span className="w-3 h-3 bg-blue-500 rounded-full border border-blue-700 inline-block"></span> Status: Gathering Requirements</span>
          )}
        </div>
        <div className="flex items-center gap-4 text-gray-600">
          <div className="border-l border-[#C0C0C0] pl-2">System: S4H</div>
          <div className="border-l border-[#C0C0C0] pl-2">Client: 100</div>
          <div className="border-l border-[#C0C0C0] pl-2">User: DEVELOPER</div>
          <div className="border-l border-[#C0C0C0] pl-2">OVR</div>
        </div>
      </div>
    </div>
  )
}

