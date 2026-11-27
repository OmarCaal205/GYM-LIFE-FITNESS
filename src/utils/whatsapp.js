export function whatsappLink(number, message = '') {
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${number}${text}`
}

/** Resuelve un botón del contenido ({ action: 'whatsapp' } o { href }) a un enlace */
export function resolveButton(button, contact, customMessage) {
  if (!button) return { href: '#' }
  if (button.action === 'whatsapp') {
    return {
      href: whatsappLink(contact.whatsapp, customMessage || contact.whatsappMessage),
      target: '_blank',
      rel: 'noopener noreferrer',
    }
  }
  return { href: button.href || '#' }
}
