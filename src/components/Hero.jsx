import { FaArrowRight, FaWhatsapp } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import useOpenStatus from '../hooks/useOpenStatus'
import { resolveButton } from '../utils/whatsapp'
import './Hero.css'

export default function Hero() {
  const { content } = useSiteContent()
  const { hero, contact, schedule } = content
  const status = useOpenStatus(schedule)

  return (
    <section id="inicio" className="hero">
      <div className="hero__bg" aria-hidden="true">
        <img src={hero.image} alt="" fetchpriority="high" />
      </div>
      <div className="hero__grain" aria-hidden="true" />

      <div className="container hero__content">
        <a href="#horarios" className={`status-pill ${status.open ? 'is-open' : ''}`}>
          <span className="status-pill__dot" />
          {status.message}
        </a>

        <p className="eyebrow hero__eyebrow">{hero.eyebrow}</p>

        <h1 className="hero__title">
          {hero.titleLines.map((line, i) => (
            <span key={i} className={`hero__line hero__line--${i}`} style={{ '--i': i }}>
              {line}
            </span>
          ))}
        </h1>

        <p className="hero__subtitle">{hero.subtitle}</p>

        <div className="hero__actions">
          <a className="btn btn--primary btn--lg" {...resolveButton(hero.primaryButton, contact)}>
            <FaWhatsapp /> {hero.primaryButton.label}
          </a>
          <a className="btn btn--ghost btn--lg" {...resolveButton(hero.secondaryButton, contact)}>
            {hero.secondaryButton.label} <FaArrowRight />
          </a>
        </div>
      </div>

      <a href="#planes" className="hero__badge" aria-label={`${hero.badge.top} ${hero.badge.price}, ${hero.badge.bottom}`}>
        <span className="hero__badge-top">{hero.badge.top}</span>
        <span className="hero__badge-price">{hero.badge.price}</span>
        <span className="hero__badge-bottom">{hero.badge.bottom}</span>
      </a>

      <div className="hero__scroll" aria-hidden="true">
        <span />
      </div>
    </section>
  )
}
