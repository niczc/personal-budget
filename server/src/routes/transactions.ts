import { Router } from 'express'
import { transactionSchema } from '@budget/shared'
import prisma from '../lib/prisma'

const router = Router()

router.get('/', async (_req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({ orderBy: { date: 'desc' } })
    res.json({ data: transactions })
  } catch {
    res.status(500).json({ error: 'Failed to fetch transactions' })
  }
})

router.post('/', async (req, res) => {
  const result = transactionSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }
  try {
    const transaction = await prisma.transaction.create({
      data: { ...result.data, date: new Date(result.data.date) },
    })
    res.status(201).json({ data: transaction })
  } catch {
    res.status(500).json({ error: 'Failed to create transaction' })
  }
})

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const existing = await prisma.transaction.findUnique({ where: { id } })
  if (!existing) {
    res.status(404).json({ error: 'Transaction not found' })
    return
  }
  const result = transactionSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }
  try {
    const transaction = await prisma.transaction.update({
      where: { id },
      data: { ...result.data, date: new Date(result.data.date) },
    })
    res.json({ data: transaction })
  } catch {
    res.status(500).json({ error: 'Failed to update transaction' })
  }
})

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const existing = await prisma.transaction.findUnique({ where: { id } })
  if (!existing) {
    res.status(404).json({ error: 'Transaction not found' })
    return
  }
  try {
    await prisma.transaction.delete({ where: { id } })
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: 'Failed to delete transaction' })
  }
})

export default router
