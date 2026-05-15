import { TransactionInput } from '@budget/shared'

export interface Transaction {
  id: number
  amount: number
  date: string
  description?: string
  category: string
  type: 'income' | 'expense'
  createdAt: string
  updatedAt: string
}

export async function getTransactions(): Promise<Transaction[]> {
  const res = await fetch('/api/transactions')
  if (!res.ok) throw new Error('Failed to fetch transactions')
  const json = await res.json()
  return json.data
}

export async function createTransaction(data: TransactionInput): Promise<Transaction> {
  const res = await fetch('/api/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create transaction')
  const json = await res.json()
  return json.data
}

export async function updateTransaction(id: number, data: TransactionInput): Promise<Transaction> {
  const res = await fetch(`/api/transactions/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update transaction')
  const json = await res.json()
  return json.data
}

export async function deleteTransaction(id: number): Promise<void> {
  const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete transaction')
}
