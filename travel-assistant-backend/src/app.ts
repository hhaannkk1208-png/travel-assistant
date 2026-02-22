import express from 'express'
import cors from 'cors'
import directionsRouter from './routes/directions.js'
import tripsRouter from './routes/trips.js'

export const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'travel-assistant-backend' })
})

app.use('/api/directions', directionsRouter)
app.use('/api/trips', tripsRouter)
