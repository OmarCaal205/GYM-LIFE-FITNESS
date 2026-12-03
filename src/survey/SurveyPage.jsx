import { useEffect, useState } from 'react'
import { attendanceApi } from '../admin/api'
import { useSiteContent } from '../context/SiteContentContext'
import { ATTENDANCE, attendanceLabel, formatSurveyWhen } from '../utils/attendance'
import './SurveyPage.css'

export default function SurveyPage({ id }) {
  const { content } = useSiteContent()
  const [survey, setSurvey] = useState(null)
  const [missing, setMissing] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState('si')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(null)

  useEffect(() => {
    let stop = false
    attendanceApi.get(id)
      .then((data) => { if (!stop) setSurvey(data.survey) })
      .catch(() => { if (!stop) setMissing(true) })
    return () => { stop = true }
  }, [id])

  useEffect(() => {
    document.title = survey
      ? `Asistencia · ${survey.activity} | Life Fitness`
      : 'Asistencia · Life Fitness'
  }, [survey])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await attendanceApi.reply(id, { name, phone, status })
      setDone(result)
    } catch (err) {
      setError(err.message)
      if (err.status === 409 && survey) setSurvey({ ...survey, open: false })
    } finally {
      setBusy(false)
    }
  }

  const when = survey ? formatSurveyWhen(survey.date, survey.time) : null

  return (
    <main className="survey">
      <img className="survey__logo" src={`${import.meta.env.BASE_URL}logo.svg`} alt={content.brand.name} />
      {missing && (
        <section className="survey__card">
          <p className="eyebrow">Asistencia</p>
          <h1>No encontramos esta encuesta</h1>
          <p>Pide a Life Fitness que te reenvíe el enlace.</p>
        </section>
      )}
      {!missing && !survey && (
        <section className="survey__card">
          <p>Cargando la encuesta…</p>
        </section>
      )}
      {survey && done && (
        <section className="survey__card">
          <p className="eyebrow">{survey.activity}</p>
          <h1>{done.updated ? 'Actualizamos tu respuesta' : 'Respuesta enviada'}</h1>
          <p>
            {name.trim()}, quedaste como <strong>{attendanceLabel(done.status)}</strong>
            {when?.day ? ` para el ${when.day}` : ''}
            {when?.hour ? ` a las ${when.hour.replace(/\.$/, '')}` : ''}.
          </p>
          <button type="button" className="btn btn--ghost" onClick={() => setDone(null)}>Cambiar respuesta</button>
        </section>
      )}
      {survey && !done && (
        <section className="survey__card">
          <p className="eyebrow">Confirma tu asistencia</p>
          <h1>{survey.activity}</h1>
          <p className="survey__when">{[when.day, when.hour].filter(Boolean).join(' · ')}</p>
          {survey.note && <p>{survey.note}</p>}
          {survey.open ? (
            <form className="survey__form" onSubmit={submit}>
              <label className="field">
                <span className="field__label">Tu nombre</span>
                <input className="field__input" value={name} required minLength={2} autoComplete="name" onChange={(event) => setName(event.target.value)} />
              </label>
              <label className="field">
                <span className="field__label">WhatsApp</span>
                <input className="field__input" value={phone} required inputMode="tel" autoComplete="tel" placeholder="5555 5555" onChange={(event) => setPhone(event.target.value)} />
              </label>
              <div className="survey__choices" role="radiogroup" aria-label="¿Vienes?">
                {ATTENDANCE.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={status === item.id}
                    className={`survey__choice ${status === item.id ? 'is-on' : ''}`}
                    onClick={() => setStatus(item.id)}
                  >
                    <strong>{item.label}</strong>
                    <span>{item.hint}</span>
                  </button>
                ))}
              </div>
              {error && <p className="field__error">{error}</p>}
              <button className="btn btn--primary btn--lg" type="submit" disabled={busy}>
                {busy ? 'Enviando…' : 'Enviar respuesta'}
              </button>
              <p className="field__hint">Tu respuesta solo la ve el gym. Si cambias de idea, vuelve a enviar con el mismo número.</p>
            </form>
          ) : (
            <p>Esta encuesta ya cerró. Si igual quieres venir, escribe al gym por WhatsApp.</p>
          )}
        </section>
      )}
    </main>
  )
}
