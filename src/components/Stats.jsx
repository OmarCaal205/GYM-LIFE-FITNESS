import { useSiteContent } from '../context/SiteContentContext'
import './Stats.css'

export default function Stats() {
  const { content } = useSiteContent()
  return (
    <section className="stats container" aria-label="Life Fitness en cifras">
      {content.stats.map((s, i) => (
        <div key={s.label} className="stats__item reveal" style={{ '--d': `${i * 80}ms` }}>
          <span className="stats__value">{s.value}</span>
          <span className="stats__label">{s.label}</span>
        </div>
      ))}
    </section>
  )
}
