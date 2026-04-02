import { useCanvasStore } from "../stores/canvasStore"
import type { XY, WH } from "../stores/canvasStore"

export const canvasAgent = {
  addComponent: (type: string, regionId: string, position: XY, version: any, slots?: any, props?: any): string => {
    return useCanvasStore.getState().addComponent({
       type,
       regionId,
       position,
       version,
       slots: slots || {},
       props: props || {},
       size: { w: 100, h: 40 } // Temporary fallback size
    })
  },
  removeComponent: (id: string): void => {
    useCanvasStore.getState().removeComponent(id)
  },
  moveComponent: (id: string, position: XY): void => {
    useCanvasStore.getState().moveComponent(id, position)
  },
  resizeComponent: (id: string, size: WH): void => {
    useCanvasStore.getState().resizeComponent(id, size)
  },
  selectComponent: (id: string | null): void => {
    useCanvasStore.getState().selectComponent(id, false)
  },
  duplicateComponent: (id: string): string => {
    return useCanvasStore.getState().duplicateComponent(id)
  },
  undo: (): void => {
    useCanvasStore.getState().undo()
  },
  redo: (): void => {
    useCanvasStore.getState().redo()
  },
  clearCanvas: (): void => {
    useCanvasStore.getState().clearCanvas()
  },
  loadFromSpec: (_spec: any): void => {
    // Phase 2 implementation
  }
}
