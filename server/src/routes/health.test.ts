import { describe, it, expect, vi, beforeEach } from 'vitest'
import express from 'express'
import request from 'supertest'

vi.mock('../lib/prisma', () => ({
  default: {
    $queryRaw: vi.fn().mockResolvedValue([{ 1: 1 }]),
  },
}))

const { default: healthRouter } = await import('./health')

describe('GET /api/health', () => {
  const app = express()
  app.use('/api/health', healthRouter)

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 200 with status ok and db connected', async () => {
    const response = await request(app).get('/api/health')
    expect(response.status).toBe(200)
    expect(response.body).toEqual({ status: 'ok', db: 'connected' })
  })
})
