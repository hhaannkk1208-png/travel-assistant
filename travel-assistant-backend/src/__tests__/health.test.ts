import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { app } from '../app.js'

describe('API health', () => {
  it('GET /api/health returns 200 and ok', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
    expect(res.body.message).toBe('travel-assistant-backend')
  })
})
