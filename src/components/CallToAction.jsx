import { FaWhatsapp } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import { resolveButton } from '../utils/whatsapp'
import './CallToAction.css'

export default function CallToAction() {
  const { content } = useSiteContent()
  const { cta, contact } = content

  return (
    <section className="cta">
      <img className="cta__bg" src={cta.image} alt="" loading="lazy" aria-hidden="true" />
      <div className="container cta__inner">
        <div className="cta__warning reveal" aria-hidden="true">!</div>
        <p className="cta__small reveal">{cta.small}</p>
        <h2 className="cta__big reveal">{cta.big}</h2>
        <p className="cta__text reveal">{cta.text}</p>
        <a className="btn btn--dark btn--lg reveal" {...resolveButton(cta.button, contact)}>
          <FaWhatsapp /> {cta.button.label}
        </a>
      </div>
    </section>
  )
}
