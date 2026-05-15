import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import TransactionForm from './TransactionForm'

function renderForm(props?: Partial<Parameters<typeof TransactionForm>[0]>) {
  const onSubmit = vi.fn()
  const onCancel = vi.fn()
  render(<TransactionForm onSubmit={onSubmit} onCancel={onCancel} {...props} />)
  return { onSubmit, onCancel }
}

function getForm() {
  return screen.getByLabelText(/amount/i).closest('form')!
}

describe('TransactionForm', () => {
  it('renders all fields', () => {
    renderForm()
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/date/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/type/i)).toBeInTheDocument()
  })

  it('calls onSubmit with parsed data when form is valid', () => {
    const { onSubmit } = renderForm()
    fireEvent.change(screen.getByLabelText(/amount/i), { target: { value: '50' } })
    fireEvent.submit(getForm())
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 50, category: 'Food', type: 'expense' }),
    )
  })

  it('shows validation error for missing amount', () => {
    const { onSubmit } = renderForm()
    fireEvent.submit(getForm())
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText(/expected number/i)).toBeInTheDocument()
  })

  it('shows validation error for negative amount', () => {
    const { onSubmit } = renderForm()
    fireEvent.change(screen.getByLabelText(/amount/i), { target: { value: '-5' } })
    fireEvent.submit(getForm())
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText(/too small/i)).toBeInTheDocument()
  })

  it('calls onCancel when Cancel is clicked', () => {
    const { onCancel } = renderForm()
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }))
    expect(onCancel).toHaveBeenCalled()
  })

  it('disables Save button while submitting', () => {
    renderForm({ isSubmitting: true })
    expect(screen.getByRole('button', { name: /saving/i })).toBeDisabled()
  })

  it('pre-fills fields from initialValues', () => {
    renderForm({
      initialValues: {
        amount: 99,
        date: '2026-01-15',
        description: 'Coffee',
        category: 'Food',
        type: 'income',
      },
    })
    expect(screen.getByLabelText(/amount/i)).toHaveValue(99)
    expect(screen.getByLabelText(/description/i)).toHaveValue('Coffee')
    expect(screen.getByLabelText(/type/i)).toHaveValue('income')
  })
})
