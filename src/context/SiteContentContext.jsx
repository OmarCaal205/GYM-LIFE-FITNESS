import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import defaultContent from '../data/siteContent'

/**
 * Contenido del sitio.
 * - La base vive en src/data/siteContent.js.
 * - Lo publicado por el panel está en public/content.json.
 * - La vista previa del panel lee un borrador en localStorage.
 */
export const DRAFT_STORAGE_KEY = 'lifefitness:draft'
const SiteContentContext = createContext(null)

function deepMerge(base, override) {
  if (Array.isArray(base) || Array.isArray(override)) return override ?? base
  if (typeof base !== 'object' || base === null) return override ?? base
  const out = { ...base }
  for (const key of Object.keys(override || {})) {
    out[key] = deepMerge(base[key], override[key])
  }
  return out
}

const BASE = import.meta.env?.BASE_URL ?? '/'

function withBase(value) {
  if (typeof value === 'string') {
    return /^\/[^/].*\.(webp|jpe?g|png|svg|gif|avif)$/i.test(value) ? BASE + value.slice(1) : value
  }
  if (Array.isArray(value)) return value.map(withBase)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withBase(v)]))
  }
  return value
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const themeVarNames = {
  primary: '--c-primary',
  accent: '--c-accent',
  background: '--c-bg',
  surface: '--c-surface',
  text: '--c-text',
  textMuted: '--c-muted',
}

function applyTheme(theme) {
  const root = document.documentElement
  Object.entries(theme || {}).forEach(([key, value]) => {
    if (themeVarNames[key] && value) root.style.setProperty(themeVarNames[key], value)
  })
}

export function SiteContentProvider({ children }) {
  const draftMode = new URLSearchParams(window.location.search).get('draft') === '1'
  const [content, setContent] = useState(defaultContent)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (draftMode) {
        const draft = loadDraft()
        if (draft) {
          const merged = deepMerge(defaultContent, draft)
          if (!cancelled) {
            setContent(merged)
            applyTheme(merged.theme)
            setReady(true)
          }
          return
        }
      }

      try {
        const response = await fetch(`${BASE}content.json`, { cache: 'no-store' })
        if (response.ok) {
          const published = await response.json()
          if (!cancelled && published && typeof published === 'object') {
            const merged = deepMerge(defaultContent, published)
            setContent(merged)
            applyTheme(merged.theme)
          }
        }
      } catch {
        /* se queda el contenido de fábrica */
      } finally {
        if (!cancelled) setReady(true)
      }
    }

    load()
    return () => { cancelled = true }
  }, [draftMode])

  useEffect(() => {
    if (!draftMode) return undefined
    const onStorage = (event) => {
      if (event.key !== DRAFT_STORAGE_KEY || !event.newValue) return
      try {
        const merged = deepMerge(defaultContent, JSON.parse(event.newValue))
        setContent(merged)
        applyTheme(merged.theme)
      } catch {
        /* borrador ilegible */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [draftMode])

  useEffect(() => {
    applyTheme(content.theme)
  }, [content.theme])

  const value = useMemo(
    () => ({
      content: withBase(content),
      rawContent: content,
      ready,
      updateContent: (next) => setContent(next),
      resetContent: () => setContent(defaultContent),
    }),
    [content, ready],
  )

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext)
  if (!ctx) throw new Error('useSiteContent debe usarse dentro de <SiteContentProvider>')
  return ctx
}
