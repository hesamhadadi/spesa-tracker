import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import mongoose from 'mongoose'

dotenv.config()
dotenv.config({ path: '.env.local', override: true })

const app = express()
const port = process.env.PORT || 4174
const mongoUri = process.env.MONGODB_URI

app.use(cors())
app.use(express.json({ limit: '1mb' }))

const budgetPlanSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    totalBudget: { type: Number, required: true },
    months: { type: Number, required: true },
    goal: { type: String, default: '' },
    items: { type: Array, default: [] },
    expenses: { type: Array, default: [] },
  },
  { timestamps: true },
)

const BudgetPlan = mongoose.model('BudgetPlan', budgetPlanSchema)

async function connect() {
  if (!mongoUri) {
    console.warn('MONGODB_URI is missing. API will run without database writes.')
    return
  }

  if (mongoose.connection.readyState === 1) return
  await mongoose.connect(mongoUri, { dbName: process.env.MONGODB_DB || 'budgetino' })
}

app.get('/api/health', (_request, response) => {
  response.json({
    ok: true,
    database: mongoose.connection.readyState === 1 ? 'connected' : 'offline',
  })
})

app.get('/api/plans/:key', async (request, response) => {
  try {
    await connect()
    const plan = await BudgetPlan.findOne({ key: request.params.key }).lean()
    response.json({ plan })
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : 'Error' })
  }
})

app.put('/api/plans/:key', async (request, response) => {
  try {
    await connect()
    if (!mongoUri) {
      response.status(503).json({ error: 'MONGODB_URI is not configured' })
      return
    }

    const payload = {
      key: request.params.key,
      totalBudget: Number(request.body.totalBudget || 0),
      months: Number(request.body.months || 1),
      goal: String(request.body.goal || ''),
      items: Array.isArray(request.body.items) ? request.body.items : [],
      expenses: Array.isArray(request.body.expenses) ? request.body.expenses : [],
    }

    const plan = await BudgetPlan.findOneAndUpdate({ key: payload.key }, payload, {
      returnDocument: 'after',
      upsert: true,
    }).lean()

    response.json({ plan })
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : 'Error' })
  }
})

app.listen(port, () => {
  console.log(`Budgetino API running on http://localhost:${port}`)
})
