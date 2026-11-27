import { useSiteContent } from '../context/SiteContentContext'
import './Coach.css'

// Nivel de carga de cada batería (se repite si hay más palabras)
const LEVELS = [0, 22, 55, 100, 100, 18, 0, 35, 30, 100, 0]

export default function Coach() {
  const { content } = useSiteContent()
  const { coach } = content

  return (
    <section className="section coach">
      <div className="container coach__grid">
        <div className="coach__text">
          <p className="eyebrow reveal">{coach.eyebrow}</p>
          <div className="batteries">
            {coach.batteryWords.map((word, i) => (
              <span
                key={i}
                className="battery reveal"
                style={{ '--f': LEVELS[i % LEVELS.length] / 100, '--d': `${i * 90}ms` }}
              >
                <span className="battery__fill" aria-hidden="true" />
                <span className="battery__word">{word}</span>
              </span>
            ))}
          </div>
          <p className="coach__signature reveal">— {coach.signature}</p>
          <p className="coach__desc reveal">{coach.text}</p>
        </div>

        <div className="coach__media reveal">
          <img src={coach.image} alt={`Entrenador de ${content.brand.name} con una alumna`} loading="lazy" />
          <div className="coach__ring" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
