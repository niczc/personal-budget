import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import TransactionList from './TransactionList'
import { Transaction } from '../api/transactions'

const sample: Transaction = {
  id: 1,
  amount: 50,
  date: '2026-05-01T00:00:00.000Z',
  description: 'Lunch',
  category: 'Food',
  type: 'expense',
  createdAt: '2026-05-01T00:00:00.000Z',
  updatedAt: '2026-05-01T00:00:00.000Z',
}

describe('TransactionList', () => {
  it('shows empty state when there are no transactions', () => {
    render(<TransactionList transactions={[]} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/no transactions/i)).toBeInTheDocument()
  })

  it('renders a row for each transaction', () => {
    render(<TransactionList transactions={[sample]} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('Lunch')).toBeInTheDocument()
    expect(screen.getByText('Food')).toBeInTheDocument()
    expect(screen.getByText('expense')).toBeInTheDocument()
  })

  it('calls onEdit with the transaction when Edit is clicked', () => {
    const onEdit = vi.fn()
    render(<TransactionList transactions={[sample]} onEdit={onEdit} onDelete={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /edit/i }))
    expect(onEdit).toHaveBeenCalledWith(sample)
  })

  it('calls onDelete with the id when Delete is confirmed', () => {
    const onDelete = vi.fn()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<TransactionList transactions={[sample]} onEdit={vi.fn()} onDelete={onDelete} />)
    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    expect(onDelete).toHaveBeenCalledWith(1)
  })

  it('does not call onDelete when Delete is cancelled', () => {
    const onDelete = vi.fn()
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<TransactionList transactions={[sample]} onEdit={vi.fn()} onDelete={onDelete} />)
    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    expect(onDelete).not.toHaveBeenCalled()
  })
})
