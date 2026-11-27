import { useEffect, useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import { whatsappLink } from '../utils/whatsapp'
import './WhatsAppButton.css'

export default function WhatsAppButton() {
  const { content } = useSiteContent()
  const { contact } = content
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <a
      className={`wa-fab ${show ? 'is-visible' : ''}`}
      href={whatsappLink(contact.whatsapp, contact.whatsappMessage)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
    >
      <FaWhatsapp />
      <span className="wa-fab__label">¿Dudas? Escríbenos</span>
    </a>
  )
}
