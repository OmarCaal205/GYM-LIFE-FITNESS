import { useEffect, useRef, useState } from 'react'
import { FaArrowDown, FaArrowUp, FaImage, FaTrash, FaUpload, FaXmark } from 'react-icons/fa6'
import { adminApi, assetUrl } from './api'

export function moveItem(list, index, direction) {
  const next = [...list]
  const target = index + direction
  if (target < 0 || target >= next.length) return next
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  )
}

export function TextField({ label, value, onChange, hint, type = 'text', placeholder }) {
  return (
    <Field label={label} hint={hint}>
      <input
        className="field__input"
        type={type}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(event) => onChange(type === 'number' ? event.target.value : event.target.value)}
      />
    </Field>
  )
}

export function AreaField({ label, value, onChange, hint, rows = 4 }) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        className="field__input field__area"
        rows={rows}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  )
}

export function Toggle({ label, checked, onChange, hint }) {
  return (
    <button type="button" className={`toggle ${checked ? 'is-on' : ''}`} onClick={() => onChange(!checked)}>
      <span className="toggle__track" aria-hidden="true"><span /></span>
      <span>
        <strong>{label}</strong>
        {hint && <small>{hint}</small>}
      </span>
    </button>
  )
}

export function ColorField({ label, value, onChange }) {
  const safe = /^#[0-9a-fA-F]{6}$/.test(value || '') ? value : '#000000'
  return (
    <label className="color-field">
      <input type="color" value={safe} aria-label={label} onChange={(event) => onChange(event.target.value)} />
      <span>
        <strong>{label}</strong>
        <input className="field__input" value={value ?? ''} onChange={(event) => onChange(event.target.value)} />
      </span>
    </label>
  )
}

export function TagsField({ label, values = [], onChange, placeholder, hint }) {
  const [text, setText] = useState('')

  function add() {
    const next = text.trim()
    if (!next) return
    onChange([...values, next])
    setText('')
  }

  return (
    <Field label={label} hint={hint}>
      <div className="tags">
        {values.map((tag, index) => (
          <span className="tag" key={`${tag}-${index}`}>
            <button type="button" aria-label="Subir" disabled={index === 0} onClick={() => onChange(moveItem(values, index, -1))}><FaArrowUp /></button>
            <em>{tag}</em>
            <button type="button" aria-label="Bajar" disabled={index === values.length - 1} onClick={() => onChange(moveItem(values, index, 1))}><FaArrowDown /></button>
            <button type="button" aria-label="Quitar" onClick={() => onChange(values.filter((_, item) => item !== index))}><FaXmark /></button>
          </span>
        ))}
      </div>
      <div className="inline-add">
        <input
          className="field__input"
          value={text}
          placeholder={placeholder}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              add()
            }
          }}
        />
        <button type="button" className="btn btn--ghost btn--sm" onClick={add}>Agregar</button>
      </div>
    </Field>
  )
}

export function ItemFrame({ title, index, total, onMove, onRemove, children, extra }) {
  return (
    <article className="item-frame">
      <header className="item-frame__bar">
        <strong>{title}</strong>
        <div className="item-frame__actions">
          {extra}
          <button type="button" className="icon-btn" aria-label="Subir" disabled={index === 0} onClick={() => onMove(-1)}><FaArrowUp /></button>
          <button type="button" className="icon-btn" aria-label="Bajar" disabled={index === total - 1} onClick={() => onMove(1)}><FaArrowDown /></button>
          <button type="button" className="icon-btn icon-btn--danger" aria-label="Eliminar" onClick={onRemove}><FaTrash /></button>
        </div>
      </header>
      <div className="item-frame__body">{children}</div>
    </article>
  )
}

export function ImageField({ label, value, onChange, hint }) {
  const [open, setOpen] = useState(false)
  const [images, setImages] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    let cancelled = false
    adminApi.images()
      .then((data) => { if (!cancelled) setImages(data.images || []) })
      .catch((err) => { if (!cancelled) setError(err.message) })
    return () => { cancelled = true }
  }, [open])

  async function onFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Elige un archivo de imagen.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const dataUrl = await readFile(file)
      const saved = await adminApi.upload(file.name, dataUrl)
      onChange(saved.path)
      setImages((current) => [saved.path, ...current.filter((item) => item !== saved.path)])
      setOpen(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="image-field">
      <span className="field__label">{label}</span>
      <div className="image-field__row">
        <button type="button" className="image-field__preview" onClick={() => setOpen(true)}>
          {value ? <img src={assetUrl(value)} alt="" /> : <FaImage />}
        </button>
        <div className="image-field__meta">
          <input className="field__input" value={value ?? ''} placeholder="/images/foto.webp" onChange={(event) => onChange(event.target.value)} />
          <div className="image-field__buttons">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpen(true)}>Biblioteca</button>
            <button type="button" className="btn btn--outline btn--sm" onClick={() => fileRef.current?.click()} disabled={busy}>
              <FaUpload /> {busy ? 'Subiendo…' : 'Subir'}
            </button>
            {value && <button type="button" className="btn btn--outline btn--sm" onClick={() => onChange('')}>Quitar</button>}
          </div>
          {hint && <span className="field__hint">{hint}</span>}
          {error && <span className="field__error">{error}</span>}
        </div>
      </div>
      <input ref={fileRef} hidden type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" onChange={onFile} />

      {open && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Biblioteca de imágenes">
          <button type="button" className="modal__backdrop" aria-label="Cerrar" onClick={() => setOpen(false)} />
          <div className="modal__panel">
            <header className="modal__bar">
              <div>
                <p className="eyebrow">Biblioteca</p>
                <h3>Elige o sube una foto</h3>
              </div>
              <button type="button" className="icon-btn" aria-label="Cerrar" onClick={() => setOpen(false)}><FaXmark /></button>
            </header>
            <div className="library">
              {images.map((src) => (
                <button
                  type="button"
                  key={src}
                  className={`library__item ${src === value ? 'is-selected' : ''}`}
                  onClick={() => { onChange(src); setOpen(false) }}
                >
                  <img src={assetUrl(src)} alt="" />
                  <span>{src.split('/').pop()}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'))
    reader.readAsDataURL(file)
  })
}
