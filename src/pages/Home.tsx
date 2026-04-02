import { useState } from "react"
import NewProjectModal from "../components/shared/NewProjectModal"

export default function Home() {
  const [showModal, setShowModal] = useState(false)

  return (
    <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4 text-gray-800 dark:text-gray-100">SpecForge</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">No projects yet. Start by creating one.</p>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700"
        >
          New Project
        </button>
      </div>

      {showModal && <NewProjectModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
