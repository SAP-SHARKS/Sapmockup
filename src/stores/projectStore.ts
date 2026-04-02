import { create } from "zustand"
import { nanoid } from "nanoid"
import type { UIVersion } from "../lib/componentRegistry"

export interface Project {
  id: string
  title: string
  ui_version: UIVersion
  floorplan: string
  canvas_state: unknown
  spec_json: unknown
  thumbnail: string | null
  created_at: number
  updated_at: number
  component_count: number
}

interface ProjectStore {
  projects: Project[]
  activeProject: Project | null
  specJson: unknown | null
  loading: boolean
  saveStatus: "idle" | "saving" | "saved" | "error"

  // Local-only persistence cache
  _saveToLocal: (projects: Project[]) => void

  fetchProjects: () => Promise<void>
  fetchProject: (id: string) => Promise<Project | null>
  createProject: (title: string, uiVersion: UIVersion, floorplan: string) => Promise<Project>
  saveCanvas: (id: string, canvasState: unknown) => Promise<void>
  saveSpec: (id: string, specJson: unknown) => Promise<void>
  saveThumbnail: (id: string, dataUrl: string) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  duplicateProject: (id: string) => Promise<Project>
  setActiveProject: (project: Project | null) => void
  setSpecJson: (spec: unknown) => void
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [],
  activeProject: null,
  specJson: null,
  loading: false,
  saveStatus: "idle",

  _saveToLocal: (projects) => {
    try {
      localStorage.setItem("specforge_projects", JSON.stringify(projects))
    } catch (e) {}
  },

  fetchProjects: async () => {
    set({ loading: true })
    try {
      const stored = localStorage.getItem("specforge_projects")
      if (stored) {
        set({ projects: JSON.parse(stored) })
      }
    } finally {
      set({ loading: false })
    }
  },

  fetchProject: async (id) => {
    let projs = get().projects
    if (projs.length === 0) {
      const stored = localStorage.getItem("specforge_projects")
      if (stored) {
         projs = JSON.parse(stored)
         set({ projects: projs })
      }
    }
    const data = projs.find(p => p.id === id)
    if (!data) return null
    set({ activeProject: data, specJson: data.spec_json ?? null })
    return data
  },

  createProject: async (title, uiVersion, floorplan) => {
    const now = Date.now()
    const data: Project = {
      id: "proj_" + nanoid(8),
      title,
      ui_version: uiVersion,
      floorplan,
      canvas_state: null,
      spec_json: null,
      thumbnail: null,
      created_at: now,
      updated_at: now,
      component_count: 0
    }
    const projects = [data, ...get().projects]
    set({ projects, activeProject: data })
    get()._saveToLocal(projects)
    return data
  },

  saveCanvas: async (id, canvasState) => {
    set({ saveStatus: "saving" })
    let projs = get().projects
    if (projs.length === 0) {
      const stored = localStorage.getItem("specforge_projects")
      if (stored) projs = JSON.parse(stored)
    }
    const projects = projs.map(p => 
      p.id === id ? { ...p, canvas_state: canvasState, updated_at: Date.now() } : p
    )
    set({ projects, saveStatus: "saved" })
    get()._saveToLocal(projects)
    setTimeout(() => set({ saveStatus: "idle" }), 2000)
  },

  saveSpec: async (id, specJson) => {
    const projects = get().projects.map(p => 
      p.id === id ? { ...p, spec_json: specJson, updated_at: Date.now() } : p
    )
    set({ projects, specJson })
    get()._saveToLocal(projects)
  },

  saveThumbnail: async (id, dataUrl) => {
    const projects = get().projects.map(p => 
      p.id === id ? { ...p, thumbnail: dataUrl, updated_at: Date.now() } : p
    )
    set({ projects })
    get()._saveToLocal(projects)
  },

  deleteProject: async (id) => {
    const projects = get().projects.filter(p => p.id !== id)
    set({ projects, activeProject: get().activeProject?.id === id ? null : get().activeProject })
    get()._saveToLocal(projects)
  },

  duplicateProject: async (id) => {
    const p = get().projects.find(x => x.id === id)
    if (!p) throw new Error("Not found")
    const now = Date.now()
    const data = { ...p, id: "proj_" + nanoid(8), title: p.title + " (Copy)", created_at: now, updated_at: now }
    const projects = [data, ...get().projects]
    set({ projects })
    get()._saveToLocal(projects)
    return data
  },

  setActiveProject: (project) => set({ activeProject: project }),
  setSpecJson: (spec) => set({ specJson: spec }),
}))
