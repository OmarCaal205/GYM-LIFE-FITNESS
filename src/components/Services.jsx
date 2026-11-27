import { FaArrowRight } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import { serviceIcons } from './icons'
import './Services.css'

export default function Services() {
  const { content } = useSiteContent()
  const { services } = content

  return (
    <section id="servicios" className="section">
      <div className="container">
        <header className="section-head reveal">
          <p className="eyebrow">{services.eyebrow}</p>
          <h2 className="section-title">{services.title}</h2>
        </header>

        <div className="bento">
          {services.items.map((s, i) => {
            const Icon = serviceIcons[s.icon]
            const hasImage = Boolean(s.image)
            return (
              <article
                key={s.name}
                className={`bento__card reveal ${hasImage ? 'bento__card--photo' : ''} ${s.featured ? 'bento__card--featured' : ''}`}
                style={{ '--d': `${(i % 4) * 70}ms` }}
              >
                {hasImage && <img src={s.image} alt="" loading="lazy" className="bento__img" />}
                <div className="bento__body">
                  {Icon && <Icon className="bento__icon" aria-hidden="true" />}
                  <h3 className="bento__title">{s.name}</h3>
                  <p className="bento__text">{s.text}</p>
                </div>
              </article>
            )
          })}

          {services.moreCard && (
            <a href={services.moreCard.button.href} className="bento__card bento__card--more reveal">
              <div className="bento__body">
                <h3 className="bento__title">{services.moreCard.title}</h3>
                <p className="bento__text">{services.moreCard.text}</p>
                <span className="bento__link">
                  {services.moreCard.button.label} <FaArrowRight />
                </span>
              </div>
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
