import { FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import { whatsappLink } from '../utils/whatsapp'
import './Footer.css'

export default function Footer() {
  const { content } = useSiteContent()
  const { brand, nav, contact, footer } = content
  const socials = [
    { key: 'facebook', Icon: FaFacebookF, label: 'Facebook' },
    { key: 'instagram', Icon: FaInstagram, label: 'Instagram' },
    { key: 'tiktok', Icon: FaTiktok, label: 'TikTok' },
  ].filter((s) => contact.social?.[s.key])

  return (
    <footer className="footer">
      <div className="container">
        <p className="footer__phrase">{footer.phrase}</p>
        <div className="footer__grid">
          <div className="footer__brand">
            <img src={brand.logo} alt={`${brand.name} ${brand.tagline}`} width="200" height="60" />
            <p>{contact.address}, {contact.city}</p>
          </div>
          <nav className="footer__nav" aria-label="Pie de página">
            {nav.map((item) => (
              <a key={item.href} href={item.href}>{item.label}</a>
            ))}
          </nav>
          <div className="footer__social">
            <a
              href={whatsappLink(contact.whatsapp, contact.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
            >
              <FaWhatsapp />
            </a>
            {socials.map(({ key, Icon, label }) => (
              <a key={key} href={contact.social[key]} target="_blank" rel="noopener noreferrer" aria-label={label}>
                <Icon />
              </a>
            ))}
          </div>
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} {brand.name} · {brand.tagline}</span>
          <a className="footer__admin" href={`${import.meta.env.BASE_URL}admin`}>Panel</a>
        </div>
      </div>
    </footer>
  )
}
