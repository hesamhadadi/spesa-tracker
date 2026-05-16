import crypto from 'node:crypto'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import mongoose from 'mongoose'

dotenv.config()
dotenv.config({ path: '.env.local', override: true })

const mongoUri = process.env.MONGODB_URI
const tokenSecret = process.env.AUTH_SECRET || 'budgetino-local-secret'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
)

const budgetPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    profile: { type: Object, default: {} },
    wallets: { type: Array, default: [] },
    recurring: { type: Array, default: [] },
    expenses: { type: Array, default: [] },
    goals: { type: Array, default: [] },
  },
  { timestamps: true },
)

const User = mongoose.models.User || mongoose.model('User', userSchema)
const BudgetPlan =
  mongoose.models.BudgetPlan || mongoose.model('BudgetPlan', budgetPlanSchema)

async function connect() {
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured')
  }

  if (mongoose.connection.readyState === 1) return
  await mongoose.connect(mongoUri, { dbName: process.env.MONGODB_DB || 'budgetino' })
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 64, 'sha512').toString('hex')
  return `${salt}:${hash}`
}

function verifyPassword(password, storedHash) {
  const [salt] = storedHash.split(':')
  return crypto.timingSafeEqual(
    Buffer.from(hashPassword(password, salt)),
    Buffer.from(storedHash),
  )
}

function createToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({ sub: String(userId), exp: Date.now() + 1000 * 60 * 60 * 24 * 30 }),
  ).toString('base64url')
  const signature = crypto
    .createHmac('sha256', tokenSecret)
    .update(payload)
    .digest('base64url')
  return `${payload}.${signature}`
}

function readToken(request) {
  const header = request.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return null

  const expected = crypto.createHmac('sha256', tokenSecret).update(payload).digest('base64url')
  if (signature !== expected) return null

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (!parsed.sub || parsed.exp < Date.now()) return null
    return parsed.sub
  } catch {
    return null
  }
}

async function requireUser(request, response, next) {
  try {
    await connect()
    const userId = readToken(request)
    if (!userId) {
      response.status(401).json({ error: 'Unauthorized' })
      return
    }

    const user = await User.findById(userId).select('_id name email').lean()
    if (!user) {
      response.status(401).json({ error: 'Unauthorized' })
      return
    }

    request.user = user
    next()
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : 'Error' })
  }
}

function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email }
}

export function createApp() {
  const app = express()

  app.use(cors())
  app.use(express.json({ limit: '2mb' }))

  app.get('/api/health', async (_request, response) => {
    try {
      await connect()
      response.json({ ok: true, database: 'connected' })
    } catch (error) {
      response.status(503).json({
        ok: false,
        database: 'offline',
        error: error instanceof Error ? error.message : 'Error',
      })
    }
  })

  app.post('/api/auth/register', async (request, response) => {
    try {
      await connect()
      const name = String(request.body.name || '').trim()
      const email = String(request.body.email || '').trim().toLowerCase()
      const password = String(request.body.password || '')

      if (!name || !email || password.length < 6) {
        response.status(400).json({ error: 'Name, valid email, and 6+ char password required' })
        return
      }

      const exists = await User.findOne({ email }).lean()
      if (exists) {
        response.status(409).json({ error: 'Email already registered' })
        return
      }

      const user = await User.create({ name, email, passwordHash: hashPassword(password) })
      response.status(201).json({ user: publicUser(user), token: createToken(user._id) })
    } catch (error) {
      response.status(500).json({ error: error instanceof Error ? error.message : 'Error' })
    }
  })

  app.post('/api/auth/login', async (request, response) => {
    try {
      await connect()
      const email = String(request.body.email || '').trim().toLowerCase()
      const password = String(request.body.password || '')
      const user = await User.findOne({ email })

      if (!user || !verifyPassword(password, user.passwordHash)) {
        response.status(401).json({ error: 'Invalid credentials' })
        return
      }

      response.json({ user: publicUser(user), token: createToken(user._id) })
    } catch (error) {
      response.status(500).json({ error: error instanceof Error ? error.message : 'Error' })
    }
  })

  app.get('/api/auth/me', requireUser, (request, response) => {
    response.json({ user: publicUser(request.user) })
  })

  app.get('/api/plan', requireUser, async (request, response) => {
    try {
      const plan = await BudgetPlan.findOne({ userId: request.user._id }).lean()
      response.json({ plan })
    } catch (error) {
      response.status(500).json({ error: error instanceof Error ? error.message : 'Error' })
    }
  })

  app.put('/api/plan', requireUser, async (request, response) => {
    try {
      const payload = {
        userId: request.user._id,
        profile: request.body.profile || {},
        wallets: Array.isArray(request.body.wallets) ? request.body.wallets : [],
        recurring: Array.isArray(request.body.recurring) ? request.body.recurring : [],
        expenses: Array.isArray(request.body.expenses) ? request.body.expenses : [],
        goals: Array.isArray(request.body.goals) ? request.body.goals : [],
      }

      const plan = await BudgetPlan.findOneAndUpdate({ userId: request.user._id }, payload, {
        returnDocument: 'after',
        upsert: true,
      }).lean()

      response.json({ plan })
    } catch (error) {
      response.status(500).json({ error: error instanceof Error ? error.message : 'Error' })
    }
  })

  return app
}
