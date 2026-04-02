import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DndContext, useSensor, useSensors, PointerSensor } from "@dnd-kit/core";
import { useProjectStore } from '../stores/projectStore';
import { useCanvasStore } from '../stores/canvasStore';
import Palette from '../components/palette/Palette';
import Canvas from '../components/canvas/Canvas';

import PropertiesPanel from '../components/properties/PropertiesPanel';
import CostEstimatorView from '../components/builder/CostEstimatorView';

export default function Builder() {
  const { projectId } = useParams();
  const fetchProject = useProjectStore((s: any) => s.fetchProject)
  const initCanvas = useCanvasStore(s => s.init)
  const loadState = useCanvasStore(s => s.loadState)
  const store = useCanvasStore()
  const uiVersion = useCanvasStore(s => s.uiVersion)
  
  const [leftOpen, setLeftOpen] = useState(true)
  const [rightOpen, setRightOpen] = useState(true)
  const [showEstimates, setShowEstimates] = useState(false)
  const [deviceMode, setDeviceMode] = useState<'desktop'|'tablet'|'mobile'>('desktop')

  const getDeviceStyles = () => {
    if (deviceMode === 'mobile') return { width: '375px', height: '812px', padding: 0, margin: '40px auto', borderRadius: '40px', border: '14px solid #1a202c', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }
    if (deviceMode === 'tablet') return { width: '768px', height: '1024px', padding: 0, margin: '40px auto', borderRadius: '24px', border: '14px solid #1a202c', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }
    return { minWidth: 'max-content', minHeight: 'max-content', padding: '3rem' }
  }

  useEffect(() => {
    if (projectId) {
      fetchProject(projectId).then((project: any) => {
        if (project) {
          if (project.canvas_state) {
            loadState(project.canvas_state)
          } else {
            initCanvas(project.id, project.ui_version, project.floorplan)
          }
        }
      })
    }
  }, [projectId, fetchProject, initCanvas, loadState])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  )

  const handleDragEnd = (event: any) => {
    const { active, over, delta } = event
    if (!active) return

    const isPaletteItem = active.data.current?.isPaletteItem
    const componentId = active.id
    
    // Dropping a palette item
    if (isPaletteItem) {
      if (!over) return // Dropped outside valid zones
      const regionId = over.id
      
      const componentType = active.data.current.type
      const meta = active.data.current.meta

      // Determine drop coordinates relative to region?
      // For now we'll just drop it at a fixed offset, or compute based on event
      // dnd-kit can provide over rect
      const rect = over.rect
      const dropX = event.delta.x - (rect ? rect.left : 0) + 100 // approximate
      const dropY = event.delta.y - (rect ? rect.top : 0) + 100

      store.addComponent({
        type: componentType,
        regionId: regionId as string,
        position: { x: Math.max(0, dropX), y: Math.max(0, dropY) },
        version: store.uiVersion,
        slots: meta?.defaultSlots || {},
        props: meta?.defaultProps || {},
        size: meta?.defaultSize || { w: 100, h: 40 }
      })
      return
    }

    // Moving existing component
    if (!delta) return
    const component = store.components.find((c: any) => c.id === componentId)
    if (!component) return

    const newX = component.position.x + delta.x
    const newY = component.position.y + delta.y
    store.moveComponent(componentId as string, { x: newX, y: newY })

    // Optional: detect if it was dropped over a different region and update regionId
  }

  const handleExportPNG = async () => {
    const el = document.getElementById("specforge-canvas")
    if (el) await (await import("../lib/export")).exportToPNG(el, projectId)
  }

  const handleExportPDF = async () => {
    const el = document.getElementById("specforge-canvas")
    if (el) await (await import("../lib/export")).exportToPDF(el, projectId)
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
        
        {/* Topbar */}
        <div className="h-12 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 shrink-0 z-10">
           <div className="flex items-center space-x-4">
             <a href="/" className="font-bold text-lg tracking-tight text-blue-600 dark:text-blue-400">SpecForge</a>
             <span className="text-gray-400">/</span>
             <span className="font-medium text-gray-700 dark:text-gray-300">Project: {projectId}</span>
           </div>

           <div className="hidden md:flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg border border-gray-200 dark:border-gray-600 shadow-inner">
             <button onClick={() => setDeviceMode('desktop')} className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${deviceMode === 'desktop' ? 'bg-white dark:bg-gray-500 shadow text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'}`}>💻 Desktop</button>
             <button onClick={() => setDeviceMode('tablet')} className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${deviceMode === 'tablet' ? 'bg-white dark:bg-gray-500 shadow text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'}`}>📱 Tablet</button>
             <button onClick={() => setDeviceMode('mobile')} className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${deviceMode === 'mobile' ? 'bg-white dark:bg-gray-500 shadow text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'}`}>📞 Mobile</button>
           </div>
           
           <div className="flex items-center space-x-2 relative group">
             <button 
               onClick={() => setShowEstimates(true)}
               className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded shadow-sm transition-colors flex items-center mr-2"
             >
                Logic & Cost Estimate
             </button>
             <button className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded shadow-sm transition-colors flex items-center">
                Export ▾
             </button>
             {/* Dropdown menu */}
             <div className="absolute right-0 top-8 mt-1 w-40 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150">
               <button onClick={handleExportPNG} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Download PNG</button>
               <button onClick={handleExportPDF} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Download PDF</button>
               <button onClick={() => import("../lib/export").then(m => m.exportToJSON(store, projectId))} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Export JSON</button>
               <button onClick={() => {
                 import("../lib/export").then(m => m.copyShareableLink(store))
                 alert("Shareable link copied to clipboard!")
               }} className="w-full text-left px-4 py-2 text-sm border-t border-gray-100 dark:border-gray-700 text-blue-600 dark:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700">Copy Share Link</button>
             </div>
           </div>
        </div>

        {showEstimates && <CostEstimatorView onClose={() => setShowEstimates(false)} />}

        {/* Workspace */}
        <div className="flex flex-1 overflow-hidden relative">
          
          {/* Palette Container */}
          <div className="relative shrink-0 h-full transition-all duration-300 ease-in-out" style={{ width: leftOpen ? '16rem' : '0px' }}>
            <div className="absolute inset-y-0 left-0 w-64 overflow-hidden z-10" style={{ transform: leftOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform 0.3s ease-in-out' }}>
              <Palette />
            </div>
          </div>
          
          {/* Toggle Palette Button */}
          <button 
             onClick={() => setLeftOpen(!leftOpen)}
             className="absolute top-1/2 z-20 w-5 h-16 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-r shadow-md flex items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transform -translate-y-1/2 transition-all duration-300 ease-in-out text-gray-500 font-bold"
             style={{ left: leftOpen ? '16rem' : '0px' }}
             title="Toggle Components Panel"
          >
             {leftOpen ? '❮' : '❯'}
          </button>
          
          {/* Canvas Wrapper */}
          <div className={`flex-1 overflow-auto relative shadow-[inset_0_2px_4px_rgba(0,0,0,0.05)] ${uiVersion === "horizon-dark" ? "bg-[#12171c]" : "bg-gray-100 dark:bg-gray-800"}`}>
            <div className={`absolute flex box-border w-full h-full ${uiVersion === "horizon-dark" ? "dark-sap-theme" : ""}`}>
              <div 
                className={`m-auto shadow-2xl transition-all duration-300 transform origin-top ring-1 ring-gray-900/5 ${deviceMode === "desktop" ? "bg-white" : "bg-white overflow-hidden"} ${uiVersion === "horizon-dark" ? "invert hue-rotate-180" : ""}`} 
                style={getDeviceStyles()}
              >
                <Canvas />
              </div>
            </div>
          </div>

          {/* Toggle Properties Button */}
          <button 
             onClick={() => setRightOpen(!rightOpen)}
             className="absolute top-1/2 z-20 w-5 h-16 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-l shadow-md flex items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transform -translate-y-1/2 transition-all duration-300 ease-in-out text-gray-500 font-bold"
             style={{ right: rightOpen ? '20rem' : '0px' }}
             title="Toggle Properties Panel"
          >
             {rightOpen ? '❯' : '❮'}
          </button>

          {/* Properties Container */}
          <div className="relative shrink-0 h-full transition-all duration-300 ease-in-out" style={{ width: rightOpen ? '20rem' : '0px' }}>
            <div className="absolute inset-y-0 right-0 w-80 overflow-hidden z-10" style={{ transform: rightOpen ? 'translateX(0)' : 'translateX(100%)', transition: 'transform 0.3s ease-in-out' }}>
               <PropertiesPanel />
            </div>
          </div>
        </div>
      </div>
    </DndContext>
  )
}
