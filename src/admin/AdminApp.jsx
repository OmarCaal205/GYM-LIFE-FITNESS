import { useEffect, useMemo, useRef, useState } from 'react'
import {
  FaArrowRightFromBracket,
  FaBars,
  FaCheck,
  FaDownload,
  FaEye,
  FaEyeSlash,
  FaRotateLeft,
} from 'react-icons/fa6'
import defaultContent from '../data/siteContent'
import { DRAFT_STORAGE_KEY, useSiteContent } from '../context/SiteContentContext'
import { adminApi, getToken, setToken } from './api'
import {
  CoachEditor,
  ContactoEditor,
  CtaEditor,
  GalleryEditor,
  HeroEditor,
  LocationEditor,
  MarcaEditor,
  MarqueeEditor,
  MenuEditor,
  PlansEditor,
  Resumen,
  ScheduleEditor,
  ServicesEditor,
  StatsEditor,
} from './editors'
import AttendanceEditor from './AttendanceEditor'
import './AdminApp.css'

const SECTIONS = [
  { id: 'resumen', label: 'Resumen', kicker: 'Inicio' },
  { id: 'asistencia', label: 'Asistencia', kicker: 'Operación' },
  { id: 'marca', label: 'Marca y colores', kicker: 'Identidad' },
  { id: 'contacto', label: 'Contacto', kicker: 'Identidad' },
  { id: 'menu', label: 'Menú', kicker: 'Página' },
  { id: 'hero', label: 'Portada', kicker: 'Página' },
  { id: 'marquee', label: 'Cinta', kicker: 'Página' },
  { id: 'stats', label: 'Cifras', kicker: 'Página' },
  { id: 'servicios', label: 'Servicios', kicker: 'Página' },
  { id: 'planes', label: 'Planes', kicker: 'Página' },
  { id: 'horarios', label: 'Horarios', kicker: 'Página' },
  { id: 'coach', label: 'Coach', kicker: 'Página' },
  { id: 'galeria', label: 'Galería', kicker: 'Página' },
  { id: 'cta', label: 'Llamado', kicker: 'Cierre' },
  { id: 'ubicacion', label: 'Ubicación y pie', kicker: 'Cierre' },
]

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export default function AdminApp() {
  const { rawContent, ready, updateContent } = useSiteContent()
  const [session, setSession] = useState(null)
  const [gate, setGate] = useState('checking')
  const [section, setSection] = useState('resumen')
  const [draft, setDraft] = useState(null)
  const [baseline, setBaseline] = useState('')
  const [preview, setPreview] = useState(() => window.innerWidth >= 1200)
  const [navOpen, setNavOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const booted = useRef(false)
  const draftRef = useRef(null)
  draftRef.current = draft

  useEffect(() => {
    document.title = 'Panel · Life Fitness'
    return () => { document.title = 'Life Fitness · Entrenamiento Total | Gimnasio en Cobán' }
  }, [])

  useEffect(() => {
    let cancelled = false
    const token = getToken()
    async function boot() {
      try {
        if (token) {
          await adminApi.session()
          if (!cancelled) setSession(token)
          return
        }
        const data = await adminApi.status()
        if (!cancelled) setGate(data.configured ? 'login' : 'setup')
      } catch (error) {
        if (cancelled) return
        setToken(null)
        setGate(error.status === 401 ? 'login' : 'offline')
      }
    }
    boot()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!ready || !session || booted.current) return
    booted.current = true
    const next = clone(rawContent)
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(next))
    setDraft(next)
    setBaseline(JSON.stringify(next))
  }, [ready, session, rawContent])

  useEffect(() => {
    if (!draft?.theme) return
    const root = document.documentElement
    const names = {
      primary: '--c-primary',
      accent: '--c-accent',
      background: '--c-bg',
      surface: '--c-surface',
      text: '--c-text',
      textMuted: '--c-muted',
    }
    Object.entries(names).forEach(([key, cssName]) => {
      if (draft.theme[key]) root.style.setProperty(cssName, draft.theme[key])
    })
  }, [draft])

  const dirty = useMemo(() => Boolean(draft) && JSON.stringify(draft) !== baseline, [draft, baseline])

  useEffect(() => {
    const onBefore = (event) => {
      if (!dirty) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBefore)
    return () => window.removeEventListener('beforeunload', onBefore)
  }, [dirty])

  function notify(message, tone = 'ok') {
    setToast({ message, tone })
    window.setTimeout(() => setToast(null), 3200)
  }

  function edit(mutator) {
    setDraft((current) => {
      const next = clone(current)
      mutator(next)
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  async function publish() {
    const current = draftRef.current
    if (!current || saving) return
    setSaving(true)
    try {
      const payload = clone(current)
      payload.contact.whatsapp = String(payload.contact.whatsapp || '').replace(/\D/g, '')
      await adminApi.publish(payload)
      updateContent(payload)
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload))
      setDraft(payload)
      setBaseline(JSON.stringify(payload))
      notify('Publicado. El sitio ya usa este contenido.')
    } catch (error) {
      if (error.status === 401) {
        setToken(null)
        setSession(null)
        setGate('login')
      }
      notify(error.message, 'bad')
    } finally {
      setSaving(false)
    }
  }

  const publishRef = useRef(publish)
  publishRef.current = publish

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        publishRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function remember(next) {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(next))
    setDraft(next)
  }

  function discard() {
    if (!dirty) return
    remember(JSON.parse(baseline))
    notify('Se descartaron los cambios sin publicar.')
  }

  function restoreFactory() {
    if (!window.confirm('¿Restaurar el contenido original del sitio? Tendrás que publicarlo para que quede en línea.')) return
    remember(clone(defaultContent))
    notify('Contenido original cargado. Publícalo para aplicarlo.')
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'life-fitness-contenido.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  function importJson(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result))
        if (!data?.brand || !data?.theme || !data?.hero) throw new Error('formato')
        remember(data)
        notify('Archivo cargado en el borrador. Revísalo y publícalo.')
      } catch {
        notify('Ese archivo no es un contenido de Life Fitness.', 'bad')
      }
    }
    reader.readAsText(file)
  }

  function logout() {
    setToken(null)
    setSession(null)
    setGate('login')
  }

  if (!session) {
    return (
      <Gate
        mode={gate}
        onSuccess={(token) => {
          setToken(token)
          setSession(token)
          setGate('ready')
        }}
      />
    )
  }

  if (!draft) {
    return <div className="admin-boot">Cargando el contenido…</div>
  }

  const current = SECTIONS.find((item) => item.id === section) || SECTIONS[0]
  const previewSrc = `${import.meta.env.BASE_URL}?draft=1`
  const showPreview = preview && section !== 'asistencia'

  return (
    <div className={`admin ${showPreview ? 'admin--preview' : ''} ${navOpen ? 'admin--nav' : ''}`}>
      <aside className="admin__side">
        <div className="admin__brand">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Life Fitness" />
          <div>
            <p className="eyebrow">Panel</p>
            <strong>Life Fitness</strong>
          </div>
        </div>
        <nav className="admin__nav" aria-label="Secciones del panel">
          {SECTIONS.map((item, index) => {
            const showKicker = index === 0 || item.kicker !== SECTIONS[index - 1].kicker
            return (
              <div key={item.id}>
                {showKicker && <span className="admin__kicker">{item.kicker}</span>}
                <button
                  type="button"
                  className={item.id === section ? 'is-active' : ''}
                  onClick={() => { setSection(item.id); setNavOpen(false) }}
                >
                  <em>{String(index + 1).padStart(2, '0')}</em>
                  {item.label}
                </button>
              </div>
            )
          })}
        </nav>
        <button type="button" className="admin__logout" onClick={logout}>
          <FaArrowRightFromBracket /> Salir
        </button>
      </aside>

      {navOpen && <button type="button" className="admin__scrim" aria-label="Cerrar menú" onClick={() => setNavOpen(false)} />}

      <div className="admin__main">
        <header className="admin__top">
          <button type="button" className="icon-btn admin__menu" aria-label="Abrir menú" onClick={() => setNavOpen(true)}>
            <FaBars />
          </button>
          <div className="admin__title">
            <p className="eyebrow">{current.kicker}</p>
            <h1>{current.label}</h1>
          </div>
          <div className="admin__tools">
            <span className={`status-dot ${dirty ? 'is-dirty' : ''}`}>{dirty ? 'Sin publicar' : 'Al día'}</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPreview((value) => !value)}>
              {preview ? <FaEyeSlash /> : <FaEye />} Vista previa
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={exportJson}><FaDownload /> Exportar</button>
            <label className="btn btn--ghost btn--sm file-btn">
              Importar
              <input type="file" accept="application/json" hidden onChange={importJson} />
            </label>
            <button type="button" className="btn btn--outline btn--sm" onClick={restoreFactory}><FaRotateLeft /> Original</button>
            <button type="button" className="btn btn--outline btn--sm" onClick={discard} disabled={!dirty}>Descartar</button>
            <button type="button" className="btn btn--primary btn--sm" onClick={publish} disabled={saving || !dirty}>
              <FaCheck /> {saving ? 'Publicando…' : 'Publicar'}
            </button>
          </div>
        </header>

        <div className="admin__workspace">
          <div className="admin__editor">
            <Editor section={section} draft={draft} edit={edit} />
          </div>
          {showPreview && (
            <aside className="admin__preview">
              <div className="admin__preview-bar">
                <span>Vista en vivo</span>
                <a href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer">Abrir sitio</a>
              </div>
              <iframe title="Vista previa del sitio" src={previewSrc} />
            </aside>
          )}
        </div>
      </div>

      {toast && <div className={`toast toast--${toast.tone}`} role="status">{toast.message}</div>}
    </div>
  )
}

function Editor({ section, draft, edit }) {
  const props = { draft, edit }
  switch (section) {
    case 'marca': return <MarcaEditor {...props} />
    case 'contacto': return <ContactoEditor {...props} />
    case 'menu': return <MenuEditor {...props} />
    case 'hero': return <HeroEditor {...props} />
    case 'marquee': return <MarqueeEditor {...props} />
    case 'stats': return <StatsEditor {...props} />
    case 'servicios': return <ServicesEditor {...props} />
    case 'planes': return <PlansEditor {...props} />
    case 'horarios': return <ScheduleEditor {...props} />
    case 'coach': return <CoachEditor {...props} />
    case 'galeria': return <GalleryEditor {...props} />
    case 'cta': return <CtaEditor {...props} />
    case 'ubicacion': return <LocationEditor {...props} />
    case 'asistencia': return <AttendanceEditor />
    default: return <Resumen draft={draft} />
  }
}

function Gate({ mode, onSuccess }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (mode === 'setup' && password !== confirm) {
      setError('Las contraseñas no coinciden.')
      return
    }
    setBusy(true)
    try {
      const result = mode === 'setup'
        ? await adminApi.setup(password)
        : await adminApi.login(password)
      onSuccess(result.token)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const setup = mode === 'setup'
  return (
    <div className="gate">
      <form className="gate__card" onSubmit={submit}>
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Life Fitness" />
        <p className="eyebrow">{setup ? 'Primer acceso' : 'Administrador'}</p>
        <h1>{setup ? 'Crea la contraseña del panel' : 'Entra al panel'}</h1>
        <p className="gate__copy">
          {mode === 'offline'
            ? 'El panel guarda en el proyecto mientras el sitio corre con npm run dev.'
            : 'Desde aquí se editan textos, precios, horarios, colores y fotos del sitio.'}
        </p>
        {mode !== 'offline' && mode !== 'checking' && (
          <>
            <label className="field">
              <span className="field__label">Contraseña</span>
              <span className="password">
                <input
                  className="field__input"
                  type={show ? 'text' : 'password'}
                  value={password}
                  autoFocus
                  minLength={6}
                  required
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button type="button" aria-label={show ? 'Ocultar' : 'Mostrar'} onClick={() => setShow((value) => !value)}>
                  {show ? <FaEyeSlash /> : <FaEye />}
                </button>
              </span>
            </label>
            {setup && (
              <label className="field">
                <span className="field__label">Confirmar</span>
                <input className="field__input" type={show ? 'text' : 'password'} value={confirm} required onChange={(event) => setConfirm(event.target.value)} />
              </label>
            )}
            {error && <p className="field__error">{error}</p>}
            <button className="btn btn--primary btn--lg" type="submit" disabled={busy}>
              {busy ? 'Entrando…' : setup ? 'Crear acceso' : 'Entrar'}
            </button>
          </>
        )}
        {mode === 'checking' && <p className="gate__copy">Conectando…</p>}
        {mode === 'offline' && <p className="field__error">{error || 'No se encontró el servidor del panel.'}</p>}
        <a className="gate__back" href={import.meta.env.BASE_URL}>Volver al sitio</a>
      </form>
    </div>
  )
}
