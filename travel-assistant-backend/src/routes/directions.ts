import { Router, Request, Response } from 'express'

const router = Router()
const API_KEY = process.env.GOOGLE_MAPS_API_KEY

/**
 * GET /api/directions?from=...&to=...&mode=drive|walk
 * 回傳預估交通時間（分鐘）。若未設定 GOOGLE_MAPS_API_KEY 則回傳 501。
 */
router.get('/', async (req: Request, res: Response) => {
  const from = req.query.from as string
  const to = req.query.to as string
  const mode = (req.query.mode as string) === 'walk' ? 'walking' : 'driving'

  if (!from?.trim() || !to?.trim()) {
    res.status(400).json({ error: '請提供 from 與 to 參數' })
    return
  }

  if (!API_KEY) {
    res.status(501).json({
      error: '未設定 GOOGLE_MAPS_API_KEY，無法自動取得交通時間',
      durationMinutes: null,
    })
    return
  }

  try {
    const url = new URL('https://maps.googleapis.com/maps/api/directions/json')
    url.searchParams.set('origin', from.trim())
    url.searchParams.set('destination', to.trim())
    url.searchParams.set('mode', mode)
    url.searchParams.set('key', API_KEY)

    const resp = await fetch(url.toString())
    const data = (await resp.json()) as {
      status: string
      routes?: Array<{
        legs: Array<{ duration: { value: number } }>
      }>
    }

    if (data.status !== 'OK' || !data.routes?.[0]?.legs?.[0]) {
      res.status(200).json({
        durationMinutes: null,
        error: data.status === 'ZERO_RESULTS' ? '找不到路線' : data.status,
      })
      return
    }

    const seconds = data.routes[0].legs[0].duration.value
    const durationMinutes = Math.round(seconds / 60)
    res.json({ durationMinutes })
  } catch (e) {
    res.status(500).json({
      error: e instanceof Error ? e.message : '取得交通時間失敗',
      durationMinutes: null,
    })
  }
})

export default router
