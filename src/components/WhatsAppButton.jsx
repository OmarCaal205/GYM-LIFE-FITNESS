import { useEffect, useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import { whatsappLink } from '../utils/whatsapp'
import './WhatsAppButton.css'

const DESKTOP = '(min-width: 960px)'

export default function WhatsAppButton() {
  const { content } = useSiteContent()
  const { contact } = content
  const [show, setShow] = useState(() => window.matchMedia(DESKTOP).matches)

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP)
    const actions = document.querySelector('.hero__actions')
    let heroVisible = true

    const sync = () => setShow(desktop.matches || !heroVisible)

    if (!actions) {
      setShow(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        heroVisible = entry.isIntersecting
        sync()
      },
      { threshold: 0.25 },
    )
    observer.observe(actions)
    desktop.addEventListener('change', sync)

    return () => {
      observer.disconnect()
      desktop.removeEventListener('change', sync)
    }
  }, [])

  if (!contact.whatsapp) return null

  return (
    <a
      className={`wa-fab ${show ? 'is-visible' : ''}`}
      href={whatsappLink(contact.whatsapp, contact.whatsappMessage)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escríbenos por WhatsApp al ${contact.whatsappDisplay || contact.whatsapp}`}
    >
      <FaWhatsapp aria-hidden="true" />
    </a>
  )
}
