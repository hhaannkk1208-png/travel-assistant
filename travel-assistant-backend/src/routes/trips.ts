import { Router, Request, Response } from 'express'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const router = Router()
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DATA_DIR = path.join(path.dirname(__dirname), '..', 'data', 'trips')

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
}

function tripPath(id: string): string {
  return path.join(DATA_DIR, `${id}.json`)
}

/** 列表摘要：不含完整 tripItemsByDay、transportBetweenByDay */
export type TripSummary = {
  id: string
  name?: string
  location?: string
  dateFrom?: string
  dateTo?: string
  updatedAt?: string
}

/**
 * GET /api/trips
 * 回傳列表：每筆的 id、name、location、dateFrom、dateTo、updatedAt（檔案 mtime）
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    await ensureDataDir()
    const files = await fs.readdir(DATA_DIR)
    const jsonFiles = files.filter((f) => f.endsWith('.json'))
    const list: TripSummary[] = []

    for (const file of jsonFiles) {
      const id = path.basename(file, '.json')
      const filePath = tripPath(id)
      const stat = await fs.stat(filePath)
      const raw = await fs.readFile(filePath, 'utf-8')
      let data: Record<string, unknown>
      try {
        data = JSON.parse(raw) as Record<string, unknown>
      } catch {
        continue
      }
      list.push({
        id,
        name: data.name as string | undefined,
        location: data.location as string | undefined,
        dateFrom: data.dateFrom as string | undefined,
        dateTo: data.dateTo as string | undefined,
        updatedAt: stat.mtime.toISOString(),
      })
    }

    list.sort((a, b) => {
      const aTime = a.updatedAt ?? ''
      const bTime = b.updatedAt ?? ''
      return bTime.localeCompare(aTime)
    })

    res.json(list)
  } catch (e) {
    res.status(500).json({
      error: e instanceof Error ? e.message : '讀取行程列表失敗',
    })
  }
})

/**
 * GET /api/trips/:id
 * 回傳單筆完整行程
 */
router.get('/:id', async (req: Request, res: Response) => {
  const id = req.params.id
  if (!id || id.includes('..') || id.includes('/')) {
    res.status(400).json({ error: '無效的 id' })
    return
  }

  try {
    const filePath = tripPath(id)
    await fs.access(filePath)
    const raw = await fs.readFile(filePath, 'utf-8')
    const data = JSON.parse(raw) as Record<string, unknown>
    data.id = id
    res.json(data)
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') {
      res.status(404).json({ error: '找不到該行程' })
      return
    }
    res.status(500).json({
      error: e instanceof Error ? e.message : '讀取行程失敗',
    })
  }
})

/**
 * POST /api/trips
 * 新增一筆：body 為完整行程，後端產生 id，寫入 data/trips/{id}.json，回傳 { id, ...body }
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    await ensureDataDir()
    const id = crypto.randomUUID()
    const body = req.body as Record<string, unknown>
    const payload = { ...body, id }
    const filePath = tripPath(id)
    await fs.writeFile(filePath, JSON.stringify(payload, null, 2), 'utf-8')
    res.status(201).json(payload)
  } catch (e) {
    res.status(500).json({
      error: e instanceof Error ? e.message : '儲存行程失敗',
    })
  }
})

/**
 * PUT /api/trips/:id
 * 更新該 id 的檔案（覆寫內容）
 */
router.put('/:id', async (req: Request, res: Response) => {
  const id = req.params.id
  if (!id || id.includes('..') || id.includes('/')) {
    res.status(400).json({ error: '無效的 id' })
    return
  }

  try {
    const filePath = tripPath(id)
    try {
      await fs.access(filePath)
    } catch {
      res.status(404).json({ error: '找不到該行程' })
      return
    }
    const body = req.body as Record<string, unknown>
    const payload = { ...body, id }
    await fs.writeFile(filePath, JSON.stringify(payload, null, 2), 'utf-8')
    res.json(payload)
  } catch (e) {
    res.status(500).json({
      error: e instanceof Error ? e.message : '更新行程失敗',
    })
  }
})

/**
 * DELETE /api/trips/:id
 * 刪除該 id 的檔案
 */
router.delete('/:id', async (req: Request, res: Response) => {
  const id = req.params.id
  if (!id || id.includes('..') || id.includes('/')) {
    res.status(400).json({ error: '無效的 id' })
    return
  }

  try {
    const filePath = tripPath(id)
    await fs.unlink(filePath)
    res.status(204).send()
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') {
      res.status(404).json({ error: '找不到該行程' })
      return
    }
    res.status(500).json({
      error: e instanceof Error ? e.message : '刪除行程失敗',
    })
  }
})

export default router
