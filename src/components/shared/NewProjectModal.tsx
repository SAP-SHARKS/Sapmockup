import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useProjectStore } from "../../stores/projectStore"
import { getFloorplansByVersion } from "../../lib/floorplans"
import type { UIVersion } from "../../lib/componentRegistry"

interface Props {
  onClose: () => void
}

export default function NewProjectModal({ onClose }: Props) {
  const navigate = useNavigate()
  const createProject = useProjectStore(s => s.createProject)

  const [title, setTitle] = useState("")
  const [version, setVersion] = useState<UIVersion>("classic")
  const availableFloorplans = getFloorplansByVersion(version)
  const [floorplanId, setFloorplanId] = useState(availableFloorplans[0]?.id || "")

  const handleVersionChange = (v: UIVersion) => {
    setVersion(v)
    setFloorplanId(getFloorplansByVersion(v)[0]?.id || "")
  }

  const handleCreate = async (useAI: boolean) => {
    if (!title) return
    const project = await createProject(title, version, floorplanId)
    onClose()
    if (useAI) {
      navigate(`/interview/${project.id}`)
    } else {
      navigate(`/builder/${project.id}`)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-[500px]">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">Create New Mockup</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Project Name</label>
            <input 
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-transparent text-gray-900 dark:text-gray-100"
              placeholder="e.g. Vendor Payment Report"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">UI Version</label>
            <div className="flex gap-2">
              {(["classic", "fiori3", "horizon"] as UIVersion[]).map(v => (
                <button
                  key={v}
                  onClick={() => handleVersionChange(v)}
                  className={`flex-1 py-2 text-sm border rounded ${version === v ? "bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-900/30 dark:text-blue-200" : "border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300"}`}
                >
                  {v === "classic" ? "Classic GUI" : v === "fiori3" ? "Fiori 3" : "Horizon"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Layout Skeleton (Floorplan)</label>
            <select 
              value={floorplanId}
              onChange={e => setFloorplanId(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-transparent text-gray-900 dark:text-gray-100"
            >
              {availableFloorplans.map(fp => (
                <option key={fp.id} value={fp.id} className="dark:bg-gray-800">{fp.label}</option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {availableFloorplans.find(f => f.id === floorplanId)?.description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">Cancel</button>
          <button 
            disabled={!title || !floorplanId}
            onClick={() => handleCreate(false)} 
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50"
          >
            Create Empty
          </button>
          <button 
            disabled={!title || !floorplanId}
            onClick={() => handleCreate(true)} 
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 font-medium"
          >
            Auto-generate via AI
          </button>
        </div>
      </div>
    </div>
  )
}
