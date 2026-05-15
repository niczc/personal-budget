import { useState, useEffect, useCallback } from 'react'
import { TransactionInput } from '@budget/shared'
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  Transaction,
} from '../api/transactions'
import TransactionList from '../components/TransactionList'
import TransactionModal from '../components/TransactionModal'

type ModalState = { mode: 'add' } | { mode: 'edit'; transaction: Transaction } | null

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modal, setModal] = useState<ModalState>(null)
  const [submitting, setSubmitting] = useState(false)

  const fetchTransactions = useCallback(async () => {
    try {
      const data = await getTransactions()
      setTransactions(data)
      setError(null)
    } catch {
      setError('Failed to load transactions.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  async function handleSave(data: TransactionInput) {
    setSubmitting(true)
    try {
      if (modal?.mode === 'edit') {
        await updateTransaction(modal.transaction.id, data)
      } else {
        await createTransaction(data)
      }
      setModal(null)
      await fetchTransactions()
    } catch {
      setError('Failed to save transaction.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteTransaction(id)
      await fetchTransactions()
    } catch {
      setError('Failed to delete transaction.')
    }
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '1.5rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
        }}
      >
        <h1 style={{ margin: 0 }}>Transactions</h1>
        <button onClick={() => setModal({ mode: 'add' })}>+ Add transaction</button>
      </div>

      {error && (
        <p
          style={{
            color: '#dc3545',
            background: '#f8d7da',
            padding: '0.75rem',
            borderRadius: '4px',
          }}
        >
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading…</p>
      ) : (
        <TransactionList
          transactions={transactions}
          onEdit={(t) => setModal({ mode: 'edit', transaction: t })}
          onDelete={handleDelete}
        />
      )}

      {modal && (
        <TransactionModal
          mode={modal.mode}
          transaction={modal.mode === 'edit' ? modal.transaction : undefined}
          onClose={() => setModal(null)}
          onSave={handleSave}
          isSubmitting={submitting}
        />
      )}
    </div>
  )
}
