// client/src/components/TransactionModal.tsx
import { useEffect } from 'react'
import { TransactionInput } from '@budget/shared'
import TransactionForm from './TransactionForm'

interface Transaction {
  id: number
  amount: number
  date: string
  description?: string
  category: string
  type: 'income' | 'expense'
}

interface Props {
  mode: 'add' | 'edit'
  transaction?: Transaction
  onClose: () => void
  onSave: (data: TransactionInput) => Promise<void>
  isSubmitting?: boolean
}

export default function TransactionModal({
  mode,
  transaction,
  onClose,
  onSave,
  isSubmitting,
}: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  }

  const dialogStyle: React.CSSProperties = {
    background: '#fff',
    borderRadius: '8px',
    padding: '1.5rem',
    width: '100%',
    maxWidth: '480px',
    maxHeight: '90vh',
    overflowY: 'auto',
  }

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  }

  const initialValues = transaction
    ? {
        amount: transaction.amount,
        date: transaction.date,
        description: transaction.description,
        category: transaction.category as TransactionInput['category'],
        type: transaction.type,
      }
    : undefined

  return (
    <div
      data-testid="modal-overlay"
      style={overlayStyle}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={dialogStyle}>
        <div style={headerStyle}>
          <h2 style={{ margin: 0 }}>{mode === 'add' ? 'Add transaction' : 'Edit transaction'}</h2>
          <button onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <TransactionForm
          initialValues={initialValues}
          onSubmit={onSave}
          onCancel={onClose}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  )
}
