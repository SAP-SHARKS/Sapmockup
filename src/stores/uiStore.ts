import { create } from "zustand"

type ActivePanel = "palette" | "properties" | "interview" | "spec"
type BuilderMode = "select" | "pan"

interface UIStore {
  activePanel: ActivePanel
  builderMode: BuilderMode
  showGrid: boolean
  zoom: number                      // 0.5 – 2.0
  showInterviewPanel: boolean
  showSpecPanel: boolean
  specActiveTab: "fs" | "ts" | "cost" | "data"
  toasts: Toast[]

  setActivePanel: (p: ActivePanel) => void
  setBuilderMode: (m: BuilderMode) => void
  toggleGrid: () => void
  setZoom: (z: number) => void
  zoomIn: () => void
  zoomOut: () => void
  resetZoom: () => void
  openInterview: () => void
  closeInterview: () => void
  openSpec: (tab?: UIStore["specActiveTab"]) => void
  closeSpec: () => void
  setSpecTab: (tab: UIStore["specActiveTab"]) => void
  addToast: (msg: string, type?: Toast["type"]) => void
  removeToast: (id: string) => void
}

interface Toast {
  id: string
  message: string
  type: "info" | "success" | "error" | "warning"
}

const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2]

export const useUIStore = create<UIStore>((set, get) => ({
  activePanel: "palette",
  builderMode: "select",
  showGrid: true,
  zoom: 1,
  showInterviewPanel: false,
  showSpecPanel: false,
  specActiveTab: "fs",
  toasts: [],

  setActivePanel: (p) => set({ activePanel: p }),
  setBuilderMode: (m) => set({ builderMode: m }),
  toggleGrid: () => set(s => ({ showGrid: !s.showGrid })),

  setZoom: (z) => set({ zoom: Math.max(0.5, Math.min(2, z)) }),
  zoomIn: () => {
    const cur = get().zoom
    const next = ZOOM_STEPS.find(s => s > cur) ?? 2
    set({ zoom: next })
  },
  zoomOut: () => {
    const cur = get().zoom
    const prev = [...ZOOM_STEPS].reverse().find(s => s < cur) ?? 0.5
    set({ zoom: prev })
  },
  resetZoom: () => set({ zoom: 1 }),

  openInterview: () => set({ showInterviewPanel: true }),
  closeInterview: () => set({ showInterviewPanel: false }),

  openSpec: (tab = "fs") => set({ showSpecPanel: true, specActiveTab: tab }),
  closeSpec: () => set({ showSpecPanel: false }),
  setSpecTab: (tab) => set({ specActiveTab: tab }),

  addToast: (message, type = "info") => {
    const id = Math.random().toString(36).slice(2)
    const toast: Toast = { id, message, type }
    set(s => ({ toasts: [...s.toasts, toast] }))
    setTimeout(() => get().removeToast(id), 3500)
  },
  removeToast: (id) => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
}))
