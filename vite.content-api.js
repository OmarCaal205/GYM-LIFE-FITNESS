import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {
  addReply,
  createSurvey,
  deleteReply,
  deleteSurvey,
  listSurveys,
  readPublic,
  updateSurvey,
} from './attendance-store.js'

const AUTH_FILE = path.resolve('data/admin-auth.json')
const CONTENT_FILE = path.resolve('public/content.json')
const IMAGES_DIR = path.resolve('public/images')
const sessions = new Set()

function readAuth() {
  try {
    return JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'))
  } catch {
    return null
  }
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 32).toString('hex')
}

function sameHash(a, b) {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  if (left.length !== right.length) return false
  return crypto.timingSafeEqual(left, right)
}

function readBody(req, limit = 8_000_000) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(Object.assign(new Error('too-large'), { code: 'too-large' }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function send(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(data))
}

function listImages() {
  const images = []
  if (fs.existsSync(path.resolve('public/logo.svg'))) images.push('/logo.svg')
  if (fs.existsSync(IMAGES_DIR)) {
    for (const file of fs.readdirSync(IMAGES_DIR)) {
      if (/\.(webp|png|jpe?g|gif|avif|svg)$/i.test(file)) images.push(`/images/${file}`)
    }
  }
  return images
}

async function handle(req, res, next) {
  const url = (req.url || '').split('?')[0]
  if (!url.startsWith('/api/')) return next()

  try {
    if (url === '/api/admin/status' && req.method === 'GET') {
      return send(res, 200, { configured: Boolean(readAuth()) })
    }

    if (url === '/api/admin/setup' && req.method === 'POST') {
      if (readAuth()) return send(res, 409, { error: 'Ya existe un acceso de administrador.' })
      const { password } = JSON.parse(await readBody(req, 20_000))
      if (typeof password !== 'string' || password.trim().length < 6) {
        return send(res, 400, { error: 'La contraseña debe tener al menos 6 caracteres.' })
      }
      const salt = crypto.randomBytes(16).toString('hex')
      fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true })
      fs.writeFileSync(AUTH_FILE, JSON.stringify({ salt, hash: hashPassword(password, salt) }, null, 2))
      const token = crypto.randomBytes(24).toString('hex')
      sessions.add(token)
      return send(res, 200, { token })
    }

    if (url === '/api/admin/session' && req.method === 'GET') {
      const token = req.headers['x-admin-token']
      if (!sessions.has(token)) return send(res, 401, { error: 'Tu sesión expiró. Entra de nuevo.' })
      return send(res, 200, { ok: true })
    }

    if (url === '/api/admin/login' && req.method === 'POST') {
      const auth = readAuth()
      if (!auth) return send(res, 409, { error: 'Primero crea la contraseña del administrador.' })
      const { password } = JSON.parse(await readBody(req, 20_000))
      const valid = typeof password === 'string' && sameHash(hashPassword(password, auth.salt), auth.hash)
      if (!valid) return send(res, 401, { error: 'Contraseña incorrecta.' })
      const token = crypto.randomBytes(24).toString('hex')
      sessions.add(token)
      return send(res, 200, { token })
    }

    const publicSurvey = url.match(/^\/api\/attendance\/([A-Za-z0-9_-]{8,24})$/)
    if (publicSurvey && req.method === 'GET') {
      const outcome = readPublic(publicSurvey[1])
      return send(res, outcome.status, outcome.body)
    }

    const reply = url.match(/^\/api\/attendance\/([A-Za-z0-9_-]{8,24})\/reply$/)
    if (reply && req.method === 'POST') {
      const input = JSON.parse(await readBody(req, 20_000))
      const outcome = await addReply(reply[1], input)
      return send(res, outcome.status, outcome.body)
    }

    const token = req.headers['x-admin-token']
    if (!sessions.has(token)) return send(res, 401, { error: 'Tu sesión expiró. Entra de nuevo.' })

    if (url === '/api/attendance' && req.method === 'GET') {
      return send(res, 200, { surveys: listSurveys() })
    }

    if (url === '/api/attendance' && req.method === 'POST') {
      const input = JSON.parse(await readBody(req, 20_000))
      const outcome = await createSurvey(input)
      return send(res, outcome.status, outcome.body)
    }

    const surveyItem = url.match(/^\/api\/attendance\/([A-Za-z0-9_-]{8,24})$/)
    if (surveyItem && req.method === 'PATCH') {
      const input = JSON.parse(await readBody(req, 20_000))
      const outcome = await updateSurvey(surveyItem[1], input)
      return send(res, outcome.status, outcome.body)
    }

    if (surveyItem && req.method === 'DELETE') {
      const outcome = await deleteSurvey(surveyItem[1])
      return send(res, outcome.status, outcome.body)
    }

    const surveyReply = url.match(/^\/api\/attendance\/([A-Za-z0-9_-]{8,24})\/responses\/([A-Za-z0-9]+)$/)
    if (surveyReply && req.method === 'DELETE') {
      const outcome = await deleteReply(surveyReply[1], surveyReply[2])
      return send(res, outcome.status, outcome.body)
    }

    if (url === '/api/content' && req.method === 'POST') {
      const data = JSON.parse(await readBody(req))
      if (!data || typeof data !== 'object' || Array.isArray(data) || !data.brand || !data.theme) {
        return send(res, 400, { error: 'El contenido no tiene el formato del sitio.' })
      }
      fs.mkdirSync(path.dirname(CONTENT_FILE), { recursive: true })
      fs.writeFileSync(CONTENT_FILE, `${JSON.stringify(data, null, 2)}\n`)
      return send(res, 200, { ok: true })
    }

    if (url === '/api/images' && req.method === 'GET') {
      return send(res, 200, { images: listImages() })
    }

    if (url === '/api/upload' && req.method === 'POST') {
      const { name, dataUrl } = JSON.parse(await readBody(req))
      const match = typeof dataUrl === 'string'
        && dataUrl.match(/^data:image\/(webp|png|jpeg|jpg|gif|avif);base64,([A-Za-z0-9+/=]+)$/)
      if (!match) return send(res, 400, { error: 'Sube una imagen JPG, PNG, WEBP, GIF o AVIF.' })
      const ext = match[1] === 'jpeg' ? 'jpg' : match[1]
      const base = String(name || 'foto')
        .toLowerCase()
        .replace(/\.[a-z0-9]+$/i, '')
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'foto'
      const filename = `${base}-${Date.now()}.${ext}`
      const buffer = Buffer.from(match[2], 'base64')
      if (buffer.length > 5_000_000) return send(res, 400, { error: 'La imagen supera 5 MB.' })
      fs.mkdirSync(IMAGES_DIR, { recursive: true })
      fs.writeFileSync(path.join(IMAGES_DIR, filename), buffer)
      return send(res, 200, { path: `/images/${filename}` })
    }

    return send(res, 404, { error: 'No encontrado.' })
  } catch (error) {
    if (error.code === 'too-large') return send(res, 413, { error: 'El archivo es demasiado grande.' })
    return send(res, 400, { error: 'No se pudo procesar la solicitud.' })
  }
}

export default function contentApiPlugin() {
  return {
    name: 'content-api',
    configureServer(server) {
      server.middlewares.use(handle)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle)
    },
  }
}
