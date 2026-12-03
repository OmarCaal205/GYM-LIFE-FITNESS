export const ACTIVITIES = [
  'Functional Training',
  'CrossFit',
  'Spinning',
  'TRX',
  'Boxeo',
  'HIIT',
  'Tabata',
  'Zumba',
  'Máquinas',
]

export const ATTENDANCE = [
  { id: 'si', label: 'Voy', short: 'Van', hint: 'Ahí estaré' },
  { id: 'talvez', label: 'Tal vez', short: 'Tal vez', hint: 'Aún no estoy seguro' },
  { id: 'no', label: 'No puedo', short: 'No van', hint: 'Esta vez no' },
]

export function surveyUrl(id) {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  return `${window.location.origin}${base}/asistencia/${id}`
}

export function formatSurveyWhen(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return { day: '', hour: '' }
  const [year, month, day] = date.split('-').map(Number)
  const when = new Date(year, month - 1, day)
  const raw = new Intl.DateTimeFormat('es-GT', { weekday: 'long', day: 'numeric', month: 'long' }).format(when)
  const titled = raw.charAt(0).toUpperCase() + raw.slice(1)
  if (!time) return { day: titled, hour: '' }
  const [hours, minutes] = time.split(':').map(Number)
  const clock = new Date(year, month - 1, day, hours || 0, minutes || 0)
  const hour = new Intl.DateTimeFormat('es-GT', { hour: 'numeric', minute: '2-digit' }).format(clock)
  return { day: titled, hour }
}

export function formatPhone(digits) {
  const value = String(digits || '')
  if (value.length === 11 && value.startsWith('502')) {
    return `${value.slice(0, 3)} ${value.slice(3, 7)} ${value.slice(7)}`
  }
  if (value.length === 8) return `${value.slice(0, 4)} ${value.slice(4)}`
  return value
}

export function formatReplyTime(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('es-GT', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function surveyShareText(survey) {
  const { day, hour } = formatSurveyWhen(survey.date, survey.time)
  const lines = [
    '¡Hola! 👋 Life Fitness',
    '',
    `Confirma si vienes a *${survey.activity}*`,
  ]
  if (day) lines.push(`📅 ${day}`)
  if (hour) lines.push(`🕕 ${hour}`)
  if (survey.note) lines.push(survey.note)
  lines.push('', 'Responde en este enlace:', surveyUrl(survey.id))
  return lines.join('\n')
}

export function surveyWhatsappShare(survey) {
  return `https://wa.me/?text=${encodeURIComponent(surveyShareText(survey))}`
}

export function tomorrowInput() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function attendanceLabel(status) {
  return ATTENDANCE.find((item) => item.id === status)?.label || status
}
