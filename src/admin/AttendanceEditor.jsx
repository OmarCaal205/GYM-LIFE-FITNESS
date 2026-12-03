import { useEffect, useRef, useState } from 'react'
import { FaCopy, FaTrash, FaWhatsapp } from 'react-icons/fa6'
import { adminApi } from './api'
import { TextField, AreaField } from './fields'
import {
  ACTIVITIES,
  ATTENDANCE,
  attendanceLabel,
  formatPhone,
  formatReplyTime,
  formatSurveyWhen,
  surveyUrl,
  surveyWhatsappShare,
  tomorrowInput,
} from '../utils/attendance'

function countStatus(survey, status) {
  return survey.responses.filter((item) => item.status === status).length
}

function replaceSurvey(list, survey) {
  return list.map((item) => (item.id === survey.id ? survey : item))
}

export default function AttendanceEditor() {
  const [surveys, setSurveys] = useState([])
  const [activity, setActivity] = useState('Functional Training')
  const [date, setDate] = useState(tomorrowInput)
  const [time, setTime] = useState('18:00')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState('')
  const [filter, setFilter] = useState({})
  const generation = useRef(0)
  const localOnly = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'

  useEffect(() => {
    let stop = false
    async function load() {
      const ticket = generation.current
      try {
        const data = await adminApi.attendance.list()
        if (!stop && ticket === generation.current) setSurveys(data.surveys || [])
      } catch (err) {
        if (!stop && ticket === generation.current) setError(err.message)
      }
    }
    load()
    const timer = window.setInterval(load, 8000)
    return () => {
      stop = true
      window.clearInterval(timer)
    }
  }, [])

  async function createSurvey(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    generation.current += 1
    try {
      const data = await adminApi.attendance.create({ activity, date, time, note })
      setSurveys((list) => [data.survey, ...list.filter((item) => item.id !== data.survey.id)])
      setNote('')
      setNotice('Enlace listo. Cópialo o ábrelo en WhatsApp para enviarlo.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function patch(id, body) {
    setError('')
    generation.current += 1
    try {
      const data = await adminApi.attendance.update(id, body)
      setSurveys((list) => replaceSurvey(list, data.survey))
    } catch (err) {
      setError(err.message)
    }
  }

  async function removeSurvey(survey) {
    if (!window.confirm(`¿Borrar la encuesta de ${survey.activity}? También se borra la lista de respuestas.`)) return
    setError('')
    generation.current += 1
    try {
      await adminApi.attendance.remove(survey.id)
      setSurveys((list) => list.filter((item) => item.id !== survey.id))
    } catch (err) {
      setError(err.message)
    }
  }

  async function removeReply(surveyId, replyId) {
    setError('')
    generation.current += 1
    try {
      const data = await adminApi.attendance.removeReply(surveyId, replyId)
      setSurveys((list) => replaceSurvey(list, data.survey))
    } catch (err) {
      setError(err.message)
    }
  }

  async function copy(value, key) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      window.setTimeout(() => setCopied(''), 1800)
    } catch {
      setError('No se pudo copiar. Selecciona el enlace y cópialo a mano.')
    }
  }

  function copyGoing(survey) {
    const { day, hour } = formatSurveyWhen(survey.date, survey.time)
    const going = survey.responses.filter((item) => item.status === 'si')
    const lines = [
      `${survey.activity} · ${day} · ${hour}`,
      `Van: ${going.length}`,
      ...going.map((item) => `• ${item.name} · ${formatPhone(item.phone)}`),
    ]
    copy(lines.join('\n'), `list-${survey.id}`)
  }

  return (
    <div className="stack">
      <article className="hero-card">
        <p className="eyebrow">WhatsApp</p>
        <h2>Encuesta de asistencia</h2>
        <p>
          Elige la clase, genera el enlace y mándalo al grupo. Cada persona responde si va,
          y aquí queda la lista para saber a cuántos esperar.
        </p>
        {localOnly && (
          <p>
            Este enlace sale de esta computadora. Para que funcione en los celulares, abre el panel
            con la IP de la red que muestra la terminal y crea la encuesta desde ahí.
          </p>
        )}
      </article>

      <form className="card" onSubmit={createSurvey}>
        <div className="card__head">
          <h3>Nueva encuesta</h3>
        </div>
        <div className="card__body">
          <div className="field">
            <span className="field__label">Clase</span>
            <div className="choice-row">
              {ACTIVITIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`choice ${activity === item ? 'is-on' : ''}`}
                  onClick={() => setActivity(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <TextField
            label="O escribe otra"
            value={activity}
            onChange={setActivity}
            placeholder="Functional Training"
          />
          <div className="form-grid">
            <TextField label="Fecha" type="date" value={date} onChange={setDate} />
            <TextField label="Hora" type="time" value={time} onChange={setTime} />
          </div>
          <AreaField
            label="Nota para el mensaje"
            value={note}
            onChange={setNote}
            rows={2}
            hint="Opcional. Sale en el mensaje de WhatsApp."
          />
          {error && <p className="field__error">{error}</p>}
          {notice && <p className="field__hint">{notice}</p>}
          <button className="btn btn--primary" type="submit" disabled={busy}>
            {busy ? 'Creando…' : 'Crear enlace'}
          </button>
        </div>
      </form>

      {surveys.length === 0 && (
        <article className="card">
          <div className="card__body">
            <p className="field__hint">Todavía no hay encuestas. La primera puede ser Functional Training.</p>
          </div>
        </article>
      )}

      {surveys.map((survey) => {
        const when = formatSurveyWhen(survey.date, survey.time)
        const link = surveyUrl(survey.id)
        const selected = filter[survey.id] || 'si'
        const visible = survey.responses
          .filter((item) => (selected === 'todas' ? true : item.status === selected))
          .slice()
          .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
        return (
          <article className="card" key={survey.id}>
            <div className="card__head">
              <div>
                <h3>{survey.activity}</h3>
                <p className="field__hint">{when.day} · {when.hour}</p>
              </div>
              <span className={`pill ${survey.open ? '' : 'pill--muted'}`}>{survey.open ? 'Abierta' : 'Cerrada'}</span>
            </div>
            <div className="card__body">
              <div className="attend-counts">
                {ATTENDANCE.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`stat-pill attend-count ${selected === item.id ? 'is-on' : ''}`}
                    onClick={() => setFilter((current) => ({ ...current, [survey.id]: item.id }))}
                  >
                    <strong>{countStatus(survey, item.id)}</strong>
                    <span>{item.short}</span>
                  </button>
                ))}
              </div>

              <div className="link-row">
                <input className="field__input" readOnly value={link} aria-label="Enlace de la encuesta" onFocus={(event) => event.target.select()} />
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => copy(link, survey.id)}>
                  <FaCopy /> {copied === survey.id ? 'Copiado' : 'Copiar'}
                </button>
                <a className="btn btn--wa btn--sm" href={surveyWhatsappShare(survey)} target="_blank" rel="noopener noreferrer">
                  <FaWhatsapp /> Enviar por WhatsApp
                </a>
              </div>

              <div className="link-row">
                <button type="button" className="btn btn--outline btn--sm" onClick={() => copyGoing(survey)}>
                  {copied === `list-${survey.id}` ? 'Lista copiada' : 'Copiar los que van'}
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setFilter((current) => ({ ...current, [survey.id]: 'todas' }))}>
                  Ver todas ({survey.responses.length})
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => patch(survey.id, { open: !survey.open })}>
                  {survey.open ? 'Cerrar encuesta' : 'Volver a abrir'}
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => removeSurvey(survey)}>
                  <FaTrash /> Borrar
                </button>
              </div>

              {visible.length === 0 ? (
                <p className="field__hint">
                  {survey.responses.length === 0
                    ? 'Todavía nadie responde. La lista se actualiza sola.'
                    : 'Nadie en este grupo.'}
                </p>
              ) : (
                <ul className="reply-list">
                  {visible.map((reply) => (
                    <li key={reply.id}>
                      <strong>{reply.name}</strong>
                      <button type="button" className="icon-btn icon-btn--danger" aria-label={`Quitar a ${reply.name}`} onClick={() => removeReply(survey.id, reply.id)}>
                        <FaTrash />
                      </button>
                      <span className="reply-meta">
                        <a href={`https://wa.me/${reply.phone}`} target="_blank" rel="noopener noreferrer">{formatPhone(reply.phone)}</a>
                        <em className={`reply-badge reply-badge--${reply.status}`}>{attendanceLabel(reply.status)}</em>
                        <time>{formatReplyTime(reply.updatedAt)}</time>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
