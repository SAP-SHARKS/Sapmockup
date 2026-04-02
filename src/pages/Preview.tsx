import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { decodeShareableState } from '../lib/export'
import { useCanvasStore } from '../stores/canvasStore'
import Canvas from '../components/canvas/Canvas'

export default function Preview() {
  const [params] = useSearchParams()
  const s = params.get('s')
  const [error, setError] = useState(false)
  const loadState = useCanvasStore(state => state.loadState)

  useEffect(() => {
    if (s) {
      const decoded = decodeShareableState(s)
      if (decoded) {
        loadState(decoded)
      } else {
         setError(true)
      }
    }
  }, [s, loadState])

  if (error || !s) {
     return (
       <div className="h-screen flex items-center justify-center bg-gray-100 font-sans">
          <h1 className="text-xl text-red-600">Invalid or corrupted share link.</h1>
       </div>
     )
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-gray-200 dark:bg-gray-900 pointer-events-none select-none">
       <div className="h-12 bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center pointer-events-auto">
          <span className="text-gray-500 font-medium">SpecForge Preview Mode (Read-Only)</span>
       </div>
       <div className="flex-1 overflow-auto relative flex">
         <div className="m-auto shadow-2xl origin-top transition-transform p-12">
            <Canvas />
         </div>
       </div>
    </div>
  )
}
