import { useEffect, useState } from 'react'

/** Hora actual (día y minutos) en la zona horaria del gym */
function nowInZone(timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date())
  const get = (t) => parts.find((p) => p.type === t)?.value
  const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
  const hour = Number(get('hour')) % 24
  return { day: dayMap[get('weekday')], minutes: hour * 60 + Number(get('minute')) }
}

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function formatHour(hhmm) {
  if (!hhmm) return ''
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

/**
 * Devuelve si el gym está abierto ahora y un mensaje corto.
 * Se actualiza cada minuto.
 */
export default function useOpenStatus(schedule) {
  const compute = () => {
    const { day, minutes } = nowInZone(schedule.timezone)
    const today = schedule.days.find((d) => d.day === day)
    if (today?.open && minutes >= toMinutes(today.open) && minutes < toMinutes(today.close)) {
      return { open: true, today: day, message: `Abierto ahora · cierra ${formatHour(today.close)}` }
    }
    if (today?.open && minutes < toMinutes(today.open)) {
      return { open: false, today: day, message: `Cerrado · abre hoy ${formatHour(today.open)}` }
    }
    // Busca el próximo día con horario
    for (let i = 1; i <= 7; i++) {
      const next = schedule.days.find((d) => d.day === (day + i) % 7)
      if (next?.open) {
        const when = i === 1 ? 'mañana' : next.label.toLowerCase()
        return { open: false, today: day, message: `Cerrado · abre ${when} ${formatHour(next.open)}` }
      }
    }
    return { open: false, today: day, message: 'Cerrado' }
  }

  const [status, setStatus] = useState(compute)
  useEffect(() => {
    const id = setInterval(() => setStatus(compute()), 60_000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schedule])
  return status
}
