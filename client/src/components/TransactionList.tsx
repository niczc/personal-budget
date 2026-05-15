// client/src/components/TransactionList.tsx
interface Transaction {
  id: number
  amount: number
  date: string
  description?: string
  category: string
  type: 'income' | 'expense'
}

interface Props {
  transactions: Transaction[]
  onEdit: (transaction: Transaction) => void
  onDelete: (id: number) => void
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

export default function TransactionList({ transactions, onEdit, onDelete }: Props) {
  if (transactions.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
        <p>No transactions yet. Add your first one!</p>
      </div>
    )
  }

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid #ddd' }}>
            Date
          </th>
          <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid #ddd' }}>
            Description
          </th>
          <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid #ddd' }}>
            Category
          </th>
          <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid #ddd' }}>
            Type
          </th>
          <th style={{ textAlign: 'right', padding: '0.5rem', borderBottom: '1px solid #ddd' }}>
            Amount
          </th>
          <th style={{ padding: '0.5rem', borderBottom: '1px solid #ddd' }}></th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((t) => (
          <tr key={t.id}>
            <td style={{ padding: '0.5rem', borderBottom: '1px solid #f0f0f0' }}>
              {formatDate(t.date)}
            </td>
            <td style={{ padding: '0.5rem', borderBottom: '1px solid #f0f0f0' }}>
              {t.description || '—'}
            </td>
            <td style={{ padding: '0.5rem', borderBottom: '1px solid #f0f0f0' }}>{t.category}</td>
            <td style={{ padding: '0.5rem', borderBottom: '1px solid #f0f0f0' }}>
              <span
                style={{
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '0.8rem',
                  background: t.type === 'income' ? '#d4edda' : '#f8d7da',
                  color: t.type === 'income' ? '#155724' : '#721c24',
                }}
              >
                {t.type}
              </span>
            </td>
            <td
              style={{ padding: '0.5rem', borderBottom: '1px solid #f0f0f0', textAlign: 'right' }}
            >
              {formatAmount(t.amount)}
            </td>
            <td
              style={{ padding: '0.5rem', borderBottom: '1px solid #f0f0f0', whiteSpace: 'nowrap' }}
            >
              <button onClick={() => onEdit(t)} style={{ marginRight: '0.5rem' }}>
                Edit
              </button>
              <button
                onClick={() => {
                  if (window.confirm('Delete this transaction?')) onDelete(t.id)
                }}
                style={{ color: '#dc3545' }}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
