import { useEffect } from 'react'

/** Press "/" anywhere (outside a text field) to focus the element with data-shortcut="search". */
export function useSlashShortcut() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t.closest('input,textarea,select,[contenteditable=true]')) return
      const el = document.querySelector<HTMLInputElement>('[data-shortcut="search"]')
      if (!el) return
      e.preventDefault()
      el.focus()
      el.select()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
}
