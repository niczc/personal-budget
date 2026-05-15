import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import TransactionModal from './TransactionModal'

function renderModal(props?: Partial<Parameters<typeof TransactionModal>[0]>) {
  const onClose = vi.fn()
  const onSave = vi.fn().mockResolvedValue(undefined)
  render(<TransactionModal mode="add" onClose={onClose} onSave={onSave} {...props} />)
  return { onClose, onSave }
}

describe('TransactionModal', () => {
  it('shows "Add transaction" title in add mode', () => {
    renderModal({ mode: 'add' })
    expect(screen.getByText(/add transaction/i)).toBeInTheDocument()
  })

  it('shows "Edit transaction" title in edit mode', () => {
    renderModal({
      mode: 'edit',
      transaction: { id: 1, amount: 50, date: '2026-05-01', category: 'Food', type: 'expense' },
    })
    expect(screen.getByText(/edit transaction/i)).toBeInTheDocument()
  })

  it('calls onClose when Escape is pressed', () => {
    const { onClose } = renderModal()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalled()
  })

  it('calls onClose when the ✕ button is clicked', () => {
    const { onClose } = renderModal()
    fireEvent.click(screen.getByRole('button', { name: /close/i }))
    expect(onClose).toHaveBeenCalled()
  })

  it('calls onClose when the overlay backdrop is clicked', () => {
    const { onClose } = renderModal()
    fireEvent.click(screen.getByTestId('modal-overlay'))
    expect(onClose).toHaveBeenCalled()
  })
})
