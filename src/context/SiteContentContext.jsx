import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import defaultContent from '../data/siteContent'

/**
 * Proveedor de contenido.
 * - Carga el contenido por defecto (src/data/siteContent.js).
 * - Si existe una versión guardada (por el futuro panel admin) en
 *   localStorage, la mezcla encima.
 * - Aplica los colores del tema como variables CSS en <html>.
 */
const STORAGE_KEY = 'lifefitness:content'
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


function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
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

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(() => {
    const saved = loadSaved()
    return saved ? deepMerge(defaultContent, saved) : defaultContent
  })

  // Aplica el tema a variables CSS
  useEffect(() => {
    const root = document.documentElement
    Object.entries(content.theme || {}).forEach(([key, value]) => {
      if (themeVarNames[key]) root.style.setProperty(themeVarNames[key], value)
    })
  }, [content.theme])

  const value = useMemo(
    () => ({
            content: withBase(content),
      // Listo para el panel admin (fase 2)
      updateContent: (next) => {
        setContent(next)
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch { /* sin almacenamiento */ }
      },
      resetContent: () => {
        setContent(defaultContent)
        try { localStorage.removeItem(STORAGE_KEY) } catch { /* sin almacenamiento */ }
      },
    }),
    [content],
  )

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext)
  if (!ctx) throw new Error('useSiteContent debe usarse dentro de <SiteContentProvider>')
  return ctx
}
