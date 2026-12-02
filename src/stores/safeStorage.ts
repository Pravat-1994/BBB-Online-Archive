import { createJSONStorage, type StateStorage } from 'zustand/middleware'

// localStorage that never throws (private windows, blocked storage, Decisions iframes).
const memory = new Map<string, string>()

const safe: StateStorage = {
  getItem: (k) => {
    try {
      return window.localStorage.getItem(k) ?? memory.get(k) ?? null
    } catch {
      return memory.get(k) ?? null
    }
  },
  setItem: (k, v) => {
    memory.set(k, v)
    try {
      window.localStorage.setItem(k, v)
    } catch {
      /* storage unavailable - keep the in-memory copy */
    }
  },
  removeItem: (k) => {
    memory.delete(k)
    try {
      window.localStorage.removeItem(k)
    } catch {
      /* ignore */
    }
  },
}

export const safeJSONStorage = createJSONStorage(() => safe)
