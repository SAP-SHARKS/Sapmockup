import { create } from "zustand"
import { nanoid } from "nanoid"
import type { UIVersion } from "../lib/componentRegistry"

export interface XY { x: number; y: number }
export interface WH { w: number; h: number }

export interface CanvasComponent {
  id: string
  type: string
  version: UIVersion
  regionId: string
  position: XY
  size: WH
  slots: Record<string, string>
  props: Record<string, unknown>
  zIndex: number
}

export interface CanvasState {
  projectId: string
  uiVersion: UIVersion
  floorplan: string
  components: CanvasComponent[]
  selectedIds: string[]
}

interface CanvasStore extends CanvasState {
  // History
  _history: CanvasState[]
  _historyIndex: number

  // Actions
  init: (projectId: string, uiVersion: UIVersion, floorplan: string) => void
  loadState: (state: CanvasState) => void

  addComponent: (component: Omit<CanvasComponent, "id" | "zIndex">) => string
  removeComponent: (id: string) => void
  removeSelected: () => void
  moveComponent: (id: string, position: XY) => void
  resizeComponent: (id: string, size: WH) => void
  updateSlot: (id: string, key: string, value: string) => void
  updateProp: (id: string, key: string, value: unknown) => void
  duplicateComponent: (id: string) => string
  bringToFront: (id: string) => void
  sendToBack: (id: string) => void

  selectComponent: (id: string | null, addToSelection?: boolean) => void
  selectAll: () => void
  clearSelection: () => void

  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean

  clearCanvas: () => void
  setUiVersion: (uiVersion: UIVersion) => void
  loadComponents: (components: CanvasComponent[]) => void

  // Computed
  selectedComponent: () => CanvasComponent | null
  maxZIndex: () => number

  // Alignment
  alignLeft: () => void
  alignTop: () => void
  distributeHorizontally: () => void
}

const SNAP = 8
const MAX_HISTORY = 50

function snap(v: number) {
  return Math.round(v / SNAP) * SNAP
}



export const useCanvasStore = create<CanvasStore>((set, get) => ({
  projectId: "",
  uiVersion: "classic",
  floorplan: "",
  components: [],
  selectedIds: [],
  _history: [],
  _historyIndex: -1,

  init: (projectId, uiVersion, floorplan) => {
    set({ projectId, uiVersion, floorplan, components: [], selectedIds: [], _history: [], _historyIndex: -1 })
  },

  loadState: (state) => {
    set({ ...state, _history: [], _historyIndex: -1 })
  },

  addComponent: (component) => {
    const id = nanoid(8)
    const maxZ = get().maxZIndex()
    const newComp: CanvasComponent = {
      ...component,
      id,
      position: { x: snap(component.position.x), y: snap(component.position.y) },
      zIndex: maxZ + 1,
    }
    set(s => {
      const components = [...s.components, newComp]
      return pushHistory(s, { components })
    })
    return id
  },

  removeComponent: (id) => {
    set(s => {
      const components = s.components.filter(c => c.id !== id)
      const selectedIds = s.selectedIds.filter(sid => sid !== id)
      return pushHistory(s, { components, selectedIds })
    })
  },

  removeSelected: () => {
    set(s => {
      const components = s.components.filter(c => !s.selectedIds.includes(c.id))
      return pushHistory(s, { components, selectedIds: [] })
    })
  },

  moveComponent: (id, position) => {
    set(s => {
      const components = s.components.map(c =>
        c.id === id ? { ...c, position: { x: snap(position.x), y: snap(position.y) } } : c
      )
      return pushHistory(s, { components })
    })
  },

  resizeComponent: (id, size) => {
    set(s => {
      const components = s.components.map(c =>
        c.id === id ? { ...c, size: { w: snap(size.w), h: snap(size.h) } } : c
      )
      return pushHistory(s, { components })
    })
  },

  updateSlot: (id, key, value) => {
    set(s => {
      const components = s.components.map(c =>
        c.id === id ? { ...c, slots: { ...c.slots, [key]: value } } : c
      )
      // Slot edits don't go in undo history (too granular) — just update
      return { components }
    })
  },

  updateProp: (id, key, value) => {
    set(s => {
      const components = s.components.map(c =>
        c.id === id ? { ...c, props: { ...c.props, [key]: value } } : c
      )
      return { components }
    })
  },

  duplicateComponent: (id) => {
    const comp = get().components.find(c => c.id === id)
    if (!comp) return ""
    const newId = nanoid(8)
    const newComp: CanvasComponent = {
      ...comp,
      id: newId,
      position: { x: snap(comp.position.x + 16), y: snap(comp.position.y + 16) },
      zIndex: get().maxZIndex() + 1,
    }
    set(s => {
      const components = [...s.components, newComp]
      return pushHistory(s, { components, selectedIds: [newId] })
    })
    return newId
  },

  bringToFront: (id) => {
    const maxZ = get().maxZIndex()
    set(s => ({
      components: s.components.map(c => c.id === id ? { ...c, zIndex: maxZ + 1 } : c)
    }))
  },

  sendToBack: (id) => {
    const minZ = Math.min(...get().components.map(c => c.zIndex))
    set(s => ({
      components: s.components.map(c => c.id === id ? { ...c, zIndex: minZ - 1 } : c)
    }))
  },

  selectComponent: (id, addToSelection = false) => {
    set(s => {
      if (id === null) return { selectedIds: [] }
      if (addToSelection) {
        const already = s.selectedIds.includes(id)
        return { selectedIds: already ? s.selectedIds.filter(sid => sid !== id) : [...s.selectedIds, id] }
      }
      return { selectedIds: [id] }
    })
  },

  selectAll: () => {
    set(s => ({ selectedIds: s.components.map(c => c.id) }))
  },

  clearSelection: () => set({ selectedIds: [] }),

  undo: () => {
    const { _history, _historyIndex } = get()
    if (_historyIndex <= 0) return
    const newIndex = _historyIndex - 1
    const state = _history[newIndex]
    set({ ...state, _historyIndex: newIndex })
  },

  redo: () => {
    const { _history, _historyIndex } = get()
    if (_historyIndex >= _history.length - 1) return
    const newIndex = _historyIndex + 1
    const state = _history[newIndex]
    set({ ...state, _historyIndex: newIndex })
  },

  canUndo: () => get()._historyIndex > 0,
  canRedo: () => get()._historyIndex < get()._history.length - 1,

  clearCanvas: () => {
    set(s => pushHistory(s, { components: [], selectedIds: [] }))
  },

  setUiVersion: (uiVersion) => {
    set(s => pushHistory(s, { uiVersion }))
  },

  loadComponents: (components) => {
    set(s => pushHistory(s, { components, selectedIds: [] }))
  },

  selectedComponent: () => {
    const { components, selectedIds } = get()
    if (selectedIds.length !== 1) return null
    return components.find(c => c.id === selectedIds[0]) ?? null
  },

  maxZIndex: () => {
    const { components } = get()
    if (components.length === 0) return 0
    return Math.max(...components.map(c => c.zIndex))
  },

  alignLeft: () => {
    set(s => {
      if (s.selectedIds.length < 2) return {}
      const comps = s.components.filter(c => s.selectedIds.includes(c.id))
      const minX = Math.min(...comps.map(c => c.position.x))
      const components = s.components.map(c => 
        s.selectedIds.includes(c.id) ? { ...c, position: { ...c.position, x: minX } } : c
      )
      return pushHistory(s, { components })
    })
  },

  alignTop: () => {
    set(s => {
      if (s.selectedIds.length < 2) return {}
      const comps = s.components.filter(c => s.selectedIds.includes(c.id))
      const minY = Math.min(...comps.map(c => c.position.y))
      const components = s.components.map(c => 
        s.selectedIds.includes(c.id) ? { ...c, position: { ...c.position, y: minY } } : c
      )
      return pushHistory(s, { components })
    })
  },

  distributeHorizontally: () => {
    set(s => {
      if (s.selectedIds.length < 3) return {}
      const comps = s.components.filter(c => s.selectedIds.includes(c.id)).sort((a,b) => a.position.x - b.position.x)
      const minX = comps[0].position.x
      const maxX = comps[comps.length - 1].position.x
      const step = (maxX - minX) / (comps.length - 1)
      const components = s.components.map(c => {
        const idx = comps.findIndex(oc => oc.id === c.id)
        if (idx > 0 && idx < comps.length - 1) {
          return { ...c, position: { ...c.position, x: snap(minX + step * idx) } }
        }
        return c
      })
      return pushHistory(s, { components })
    })
  },
}))

// Helper — push to undo history
function pushHistory(
  s: CanvasStore,
  partial: Partial<CanvasState>
): Partial<CanvasStore> {
  const snap: CanvasState = {
    projectId: s.projectId,
    uiVersion: s.uiVersion,
    floorplan: s.floorplan,
    components: s.components,
    selectedIds: s.selectedIds,
    ...partial,
  }
  const newHistory = s._history.slice(0, s._historyIndex + 1)
  newHistory.push(snap)
  if (newHistory.length > MAX_HISTORY) newHistory.shift()
  return {
    ...partial,
    _history: newHistory,
    _historyIndex: newHistory.length - 1,
  }
}
