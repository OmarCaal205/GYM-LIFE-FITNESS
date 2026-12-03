import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const FILE = path.resolve('data/attendance.json')
const STATUSES = new Set(['si', 'no', 'talvez'])
const MAX_SURVEYS = 80
const MAX_REPLIES = 500

let queue = Promise.resolve()

function readStore() {
  try {
    const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
    if (!data || !Array.isArray(data.surveys)) return { surveys: [] }
    return data
  } catch {
    return { surveys: [] }
  }
}

function writeStore(data) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true })
  fs.writeFileSync(FILE, `${JSON.stringify(data, null, 2)}\n`)
}

function withStore(mutator) {
  const job = queue.then(() => {
    const data = readStore()
    const outcome = mutator(data)
    if (outcome.write) writeStore(data)
    return outcome
  })
  queue = job.then(() => undefined, () => undefined)
  return job
}

function cleanText(value, max) {
  return String(value || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

function cleanPhone(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 15)
  if (digits.length < 8) return ''
  return digits
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

function validTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value || '')
}

function newId(taken) {
  let id = ''
  do {
    id = crypto.randomBytes(9).toString('base64url')
  } while (taken.has(id))
  return id
}

export function publicSurvey(survey) {
  return {
    id: survey.id,
    activity: survey.activity,
    date: survey.date,
    time: survey.time,
    note: survey.note || '',
    open: Boolean(survey.open),
  }
}

export function listSurveys() {
  return readStore().surveys
    .slice()
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
}

export function readPublic(id) {
  const survey = readStore().surveys.find((item) => item.id === id)
  if (!survey) return { status: 404, body: { error: 'Esta encuesta no existe.' } }
  return { status: 200, body: { survey: publicSurvey(survey) } }
}

export function createSurvey(input) {
  return withStore((data) => {
    const activity = cleanText(input?.activity, 60)
    const date = String(input?.date || '')
    const time = String(input?.time || '')
    const note = cleanText(input?.note, 180)
    if (activity.length < 2) return { status: 400, body: { error: 'Escribe la clase o actividad.' } }
    if (!validDate(date) || !validTime(time)) {
      return { status: 400, body: { error: 'Elige una fecha y una hora válidas.' } }
    }
    if (data.surveys.length >= MAX_SURVEYS) {
      return { status: 400, body: { error: 'Hay demasiadas encuestas. Borra alguna antigua.' } }
    }
    const survey = {
      id: newId(new Set(data.surveys.map((item) => item.id))),
      activity,
      date,
      time,
      note,
      open: true,
      createdAt: new Date().toISOString(),
      responses: [],
    }
    data.surveys.push(survey)
    return { write: true, status: 200, body: { survey } }
  })
}

export function updateSurvey(id, input) {
  return withStore((data) => {
    const survey = data.surveys.find((item) => item.id === id)
    if (!survey) return { status: 404, body: { error: 'Esta encuesta no existe.' } }
    if (input?.activity !== undefined) {
      const activity = cleanText(input.activity, 60)
      if (activity.length < 2) return { status: 400, body: { error: 'Escribe la clase o actividad.' } }
      survey.activity = activity
    }
    if (input?.date !== undefined || input?.time !== undefined) {
      const date = input?.date !== undefined ? String(input.date) : survey.date
      const time = input?.time !== undefined ? String(input.time) : survey.time
      if (!validDate(date) || !validTime(time)) {
        return { status: 400, body: { error: 'Elige una fecha y una hora válidas.' } }
      }
      survey.date = date
      survey.time = time
    }
    if (input?.note !== undefined) survey.note = cleanText(input.note, 180)
    if (input?.open !== undefined) survey.open = Boolean(input.open)
    return { write: true, status: 200, body: { survey } }
  })
}

export function deleteSurvey(id) {
  return withStore((data) => {
    const before = data.surveys.length
    data.surveys = data.surveys.filter((item) => item.id !== id)
    if (data.surveys.length === before) return { status: 404, body: { error: 'Esta encuesta no existe.' } }
    return { write: true, status: 200, body: { ok: true } }
  })
}

export function deleteReply(surveyId, replyId) {
  return withStore((data) => {
    const survey = data.surveys.find((item) => item.id === surveyId)
    if (!survey) return { status: 404, body: { error: 'Esta encuesta no existe.' } }
    const before = survey.responses.length
    survey.responses = survey.responses.filter((item) => item.id !== replyId)
    if (survey.responses.length === before) return { status: 404, body: { error: 'Esa respuesta no existe.' } }
    return { write: true, status: 200, body: { survey } }
  })
}

export function addReply(id, input) {
  return withStore((data) => {
    const survey = data.surveys.find((item) => item.id === id)
    if (!survey) return { status: 404, body: { error: 'Esta encuesta no existe.' } }
    if (!survey.open) return { status: 409, body: { error: 'Esta encuesta ya cerró.' } }
    const name = cleanText(input?.name, 60)
    const phone = cleanPhone(input?.phone)
    const status = String(input?.status || '')
    if (name.length < 2) return { status: 400, body: { error: 'Escribe tu nombre.' } }
    if (!phone) return { status: 400, body: { error: 'Escribe un WhatsApp válido, con al menos 8 dígitos.' } }
    if (!STATUSES.has(status)) return { status: 400, body: { error: 'Elige si vas, tal vez o no puedes.' } }
    if (survey.responses.length >= MAX_REPLIES) {
      return { status: 400, body: { error: 'Esta encuesta ya no acepta más respuestas.' } }
    }
    const now = new Date().toISOString()
    const existing = survey.responses.find((item) => item.phone === phone)
    if (existing) {
      existing.name = name
      existing.status = status
      existing.updatedAt = now
      return { write: true, status: 200, body: { ok: true, updated: true, status } }
    }
    survey.responses.push({
      id: crypto.randomBytes(6).toString('hex'),
      name,
      phone,
      status,
      createdAt: now,
      updatedAt: now,
    })
    return { write: true, status: 200, body: { ok: true, updated: false, status } }
  })
}
