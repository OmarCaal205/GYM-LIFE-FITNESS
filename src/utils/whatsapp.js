export function whatsappLink(number, message = '') {
  const digits = String(number || '').replace(/\D/g, '')
  if (!digits) return '#'
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${digits}${text}`
}

/** Abre Waze en el pin del mapa, o en la dirección si no hay coordenadas. */
export function wazeLink(contact) {
  const embed = contact?.mapsEmbed || ''
  const lng = embed.match(/!2d(-?\d+(?:\.\d+)?)/)
  const lat = embed.match(/!3d(-?\d+(?:\.\d+)?)/)
  if (lat && lng) return `https://www.waze.com/ul?ll=${lat[1]},${lng[1]}&navigate=yes`
  const query = encodeURIComponent([contact?.address, contact?.city].filter(Boolean).join(', '))
  return `https://www.waze.com/ul?q=${query}&navigate=yes`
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
