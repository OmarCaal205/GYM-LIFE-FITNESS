import { FaLocationDot, FaWhatsapp, FaWaze, FaMapLocationDot, FaClock } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import { whatsappLink } from '../utils/whatsapp'
import { formatHour } from '../hooks/useOpenStatus'
import './Location.css'

export default function Location() {
  const { content } = useSiteContent()
  const { location, contact, schedule } = content
  const q = encodeURIComponent(contact.mapsQuery)
  const weekday = schedule.days.find((d) => d.day === 1)
  const saturday = schedule.days.find((d) => d.day === 6)

  return (
    <section id="ubicacion" className="section">
      <div className="container">
        <header className="section-head reveal">
          <p className="eyebrow">{location.eyebrow}</p>
          <h2 className="section-title">{location.title}</h2>
        </header>

        <div className="location">
          <div className="location__map reveal">
            <iframe
              title={`Mapa de ${content.brand.name}`}
              src={contact.mapsEmbed || `https://maps.google.com/maps?q=${q}&z=16&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <div className="location__card reveal">
            <div className="location__item">
              <FaLocationDot className="location__icon" aria-hidden="true" />
              <div>
                <strong>Dirección</strong>
                <span>{contact.address}</span>
                <span>{contact.city}</span>
              </div>
            </div>
            <div className="location__item">
              <FaWhatsapp className="location__icon" aria-hidden="true" />
              <div>
                <strong>WhatsApp</strong>
                <a href={whatsappLink(contact.whatsapp, contact.whatsappMessage)} target="_blank" rel="noopener noreferrer">
                  {contact.whatsappDisplay}
                </a>
              </div>
            </div>
            <div className="location__item">
              <FaClock className="location__icon" aria-hidden="true" />
              <div>
                <strong>Horario</strong>
                {weekday?.open && <span>Lun – Vie · {formatHour(weekday.open)} – {formatHour(weekday.close)}</span>}
                {saturday?.open && <span>Sábado · {formatHour(saturday.open)} – {formatHour(saturday.close)}</span>}
              </div>
            </div>
            <div className="location__actions">
              <a className="btn btn--primary" href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noopener noreferrer">
                <FaMapLocationDot /> Cómo llegar
              </a>
              <a className="btn btn--outline" href={contact.mapsUrl || `https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noopener noreferrer">
                <FaWaze /> Waze
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
