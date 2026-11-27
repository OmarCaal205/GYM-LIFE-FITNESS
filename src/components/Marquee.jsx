import { FaBolt } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import './Marquee.css'

export default function Marquee() {
  const { content } = useSiteContent()
  const items = content.marquee
  // Se duplica la lista para un desplazamiento infinito sin saltos
  const loop = [...items, ...items]

  return (
    <div className="marquee" aria-label={items.join(', ')}>
      <div className="marquee__track" aria-hidden="true">
        {loop.map((item, i) => (
          <span key={i} className="marquee__item">
            {item} <FaBolt className="marquee__icon" />
          </span>
        ))}
      </div>
    </div>
  )
}
