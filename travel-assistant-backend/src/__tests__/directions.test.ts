import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { app } from '../app.js'

describe('GET /api/directions', () => {
  it('returns 400 when from or to is missing', async () => {
    const res = await request(app)
      .get('/api/directions')
      .query({ from: '台北', to: '' })
    expect(res.status).toBe(400)
    expect(res.body.error).toContain('from 與 to')
  })

  it('returns 501 or 200 when API key not set', async () => {
    const res = await request(app)
      .get('/api/directions')
      .query({ from: '台北車站', to: '松山機場', mode: 'drive' })
    expect([200, 501]).toContain(res.status)
    if (res.status === 501) {
      expect(res.body.error).toContain('GOOGLE_MAPS_API_KEY')
      expect(res.body.durationMinutes).toBeNull()
    }
  })
})
