export const SHARED_VERSION = '1.0.0'

import { z } from 'zod'

export const CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Health',
  'Entertainment',
  'Other',
] as const

export const transactionSchema = z.object({
  amount: z.number().positive(),
  date: z.string().min(1),
  description: z.string().optional(),
  category: z.enum(CATEGORIES),
  type: z.enum(['income', 'expense']),
})

export type TransactionInput = z.infer<typeof transactionSchema>
