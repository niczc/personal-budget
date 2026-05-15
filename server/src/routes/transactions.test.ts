import { describe, it, expect, vi, beforeEach } from 'vitest'
import express from 'express'
import request from 'supertest'

const mockPrisma = {
  transaction: {
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    findUnique: vi.fn(),
  },
}

vi.mock('../lib/prisma', () => ({ default: mockPrisma }))

const { default: transactionsRouter } = await import('./transactions')

const app = express()
app.use(express.json())
app.use('/api/transactions', transactionsRouter)

const sample = {
  id: 1,
  amount: 50.0,
  date: new Date('2026-05-01T00:00:00.000Z'),
  description: 'Lunch',
  category: 'Food',
  type: 'expense',
  createdAt: new Date(),
  updatedAt: new Date(),
}

const validBody = {
  amount: 50.0,
  date: '2026-05-01',
  description: 'Lunch',
  category: 'Food',
  type: 'expense',
}

beforeEach(() => vi.clearAllMocks())

describe('GET /api/transactions', () => {
  it('returns transactions ordered by date desc', async () => {
    mockPrisma.transaction.findMany.mockResolvedValue([sample])
    const res = await request(app).get('/api/transactions')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(1)
    expect(mockPrisma.transaction.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { date: 'desc' } }),
    )
  })
})

describe('POST /api/transactions', () => {
  it('creates and returns the transaction', async () => {
    mockPrisma.transaction.create.mockResolvedValue(sample)
    const res = await request(app).post('/api/transactions').send(validBody)
    expect(res.status).toBe(201)
    expect(res.body.data.id).toBe(1)
  })

  it('returns 400 for missing required field', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .send({ ...validBody, amount: undefined })
    expect(res.status).toBe(400)
  })

  it('returns 400 for amount <= 0', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .send({ ...validBody, amount: -5 })
    expect(res.status).toBe(400)
  })
})

describe('PUT /api/transactions/:id', () => {
  it('updates and returns the transaction', async () => {
    mockPrisma.transaction.findUnique.mockResolvedValue(sample)
    mockPrisma.transaction.update.mockResolvedValue({ ...sample, amount: 75 })
    const res = await request(app)
      .put('/api/transactions/1')
      .send({ ...validBody, amount: 75 })
    expect(res.status).toBe(200)
    expect(res.body.data.amount).toBe(75)
  })

  it('returns 404 for unknown id', async () => {
    mockPrisma.transaction.findUnique.mockResolvedValue(null)
    const res = await request(app).put('/api/transactions/999').send(validBody)
    expect(res.status).toBe(404)
  })

  it('returns 400 for invalid body', async () => {
    mockPrisma.transaction.findUnique.mockResolvedValue(sample)
    const res = await request(app)
      .put('/api/transactions/1')
      .send({ ...validBody, type: 'invalid' })
    expect(res.status).toBe(400)
  })
})

describe('DELETE /api/transactions/:id', () => {
  it('deletes and returns success', async () => {
    mockPrisma.transaction.findUnique.mockResolvedValue(sample)
    mockPrisma.transaction.delete.mockResolvedValue(sample)
    const res = await request(app).delete('/api/transactions/1')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('returns 404 for unknown id', async () => {
    mockPrisma.transaction.findUnique.mockResolvedValue(null)
    const res = await request(app).delete('/api/transactions/999')
    expect(res.status).toBe(404)
  })
})
