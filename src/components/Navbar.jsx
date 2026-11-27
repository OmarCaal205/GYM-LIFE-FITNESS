import { useEffect, useState } from 'react'
import { FaBars, FaXmark, FaWhatsapp } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import { resolveButton } from '../utils/whatsapp'
import './Navbar.css'

export default function Navbar() {
  const { content } = useSiteContent()
  const { brand, nav, navCta, contact } = content
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Bloquea el scroll del body con el menú móvil abierto
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${open ? 'nav--open' : ''}`}>
      <div className="nav__inner container">
        <a href="#inicio" className="nav__logo" aria-label={`${brand.name} — inicio`} onClick={() => setOpen(false)}>
          <img src={brand.logo} alt={`${brand.name} ${brand.tagline}`} width="160" height="48" />
        </a>

        <nav className="nav__links" aria-label="Principal">
          {nav.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
          <a className="btn btn--primary nav__cta-mobile" {...resolveButton(navCta, contact)}>
            <FaWhatsapp /> {navCta.label}
          </a>
        </nav>

        <a className="btn btn--primary btn--sm nav__cta" {...resolveButton(navCta, contact)}>
          <FaWhatsapp /> {navCta.label}
        </a>

        <button
          className="nav__toggle"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <FaXmark /> : <FaBars />}
        </button>
      </div>
    </header>
  )
}
