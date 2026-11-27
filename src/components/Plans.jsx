import { useState } from 'react'
import { FaCheck, FaWhatsapp, FaWandMagicSparkles } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import { whatsappLink } from '../utils/whatsapp'
import './Plans.css'

/** Reglas del recomendador de planes */
function recommend(duration, days) {
  if (duration === 'try') return 'sesion'
  if (duration === 'week') return '1semana'
  if (duration === 'twoweeks') return '2semanas'
  if (duration === 'month') return days === 'few' ? '3dias' : days === 'many' ? 'mes' : null
  return null
}

export default function Plans() {
  const { content } = useSiteContent()
  const { plans, contact } = content
  const { finder } = plans
  const [duration, setDuration] = useState(null)
  const [days, setDays] = useState(null)
  const recommended = recommend(duration, days)

  const pickDuration = (v) => {
    setDuration(v)
    if (v !== 'month') setDays(null)
  }

  return (
    <section id="planes" className="section plans">
      <div className="container">
        <header className="section-head section-head--center reveal">
          <p className="eyebrow">{plans.eyebrow}</p>
          <h2 className="section-title">{plans.title}</h2>
          <p className="section-sub">{plans.subtitle}</p>
        </header>

        {/* Recomendador */}
        <div className="finder reveal">
          <div className="finder__intro">
            <FaWandMagicSparkles className="finder__icon" aria-hidden="true" />
            <div>
              <h3>{finder.title}</h3>
              <p>{finder.subtitle}</p>
            </div>
          </div>
          <div className="finder__q">
            <span className="finder__label">{finder.q1.label}</span>
            <div className="chips" role="radiogroup" aria-label={finder.q1.label}>
              {finder.q1.options.map((o) => (
                <button
                  key={o.value}
                  role="radio"
                  aria-checked={duration === o.value}
                  className={`chip ${duration === o.value ? 'is-active' : ''}`}
                  onClick={() => pickDuration(o.value)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          {duration === 'month' && (
            <div className="finder__q finder__q--in">
              <span className="finder__label">{finder.q2.label}</span>
              <div className="chips" role="radiogroup" aria-label={finder.q2.label}>
                {finder.q2.options.map((o) => (
                  <button
                    key={o.value}
                    role="radio"
                    aria-checked={days === o.value}
                    className={`chip ${days === o.value ? 'is-active' : ''}`}
                    onClick={() => setDays(o.value)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="finder__result" aria-live="polite">
            {recommended && (
              <>Te recomendamos: <strong>{plans.items.find((p) => p.id === recommended)?.name}</strong> 👇</>
            )}
          </p>
        </div>

        {/* Tarjetas */}
        <div className="plans__grid">
          {plans.items.map((p, i) => {
            const isRec = recommended === p.id
            return (
              <article
                key={p.id}
                className={`plan reveal ${p.highlight ? 'plan--highlight' : ''} ${isRec ? 'plan--recommended' : ''} ${recommended && !isRec ? 'plan--dim' : ''}`}
                style={{ '--d': `${i * 70}ms` }}
              >
                {(isRec || p.badge) && (
                  <span className="plan__badge">{isRec ? 'Recomendado para ti' : p.badge}</span>
                )}
                <h3 className="plan__name">{p.name}</h3>
                <div className="plan__price">
                  <span className="plan__currency">Q</span>
                  <span className="plan__amount">{p.price}</span>
                </div>
                <span className="plan__period">{p.period}</span>
                <ul className="plan__perks">
                  {p.perks.map((perk) => (
                    <li key={perk}><FaCheck aria-hidden="true" /> {perk}</li>
                  ))}
                </ul>
                <a
                  className={`btn ${p.highlight || isRec ? 'btn--primary' : 'btn--outline'} plan__btn`}
                  href={whatsappLink(contact.whatsapp, `¡Hola Life Fitness! 👋 Me interesa el plan "${p.name}" (Q${p.price}). ¿Cómo me inscribo?`)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaWhatsapp /> {plans.buttonLabel}
                </a>
              </article>
            )
          })}
        </div>

        <p className="plans__note reveal">🎉 {plans.note}</p>
      </div>
    </section>
  )
}
