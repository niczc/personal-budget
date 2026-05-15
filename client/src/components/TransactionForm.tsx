// client/src/components/TransactionForm.tsx
import { useState } from 'react'
import { transactionSchema, CATEGORIES, TransactionInput } from '@budget/shared'

interface Props {
  initialValues?: Partial<TransactionInput>
  onSubmit: (data: TransactionInput) => void
  onCancel: () => void
  isSubmitting?: boolean
}

function today() {
  return new Date().toISOString().split('T')[0]
}

export default function TransactionForm({
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting,
}: Props) {
  const [values, setValues] = useState({
    amount: initialValues?.amount?.toString() ?? '',
    date: initialValues?.date?.split('T')[0] ?? today(),
    description: initialValues?.description ?? '',
    category: initialValues?.category ?? CATEGORIES[0],
    type: initialValues?.type ?? 'expense',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  function set(field: string, value: string) {
    setValues((v) => ({ ...v, [field]: value }))
    setErrors((e) => ({ ...e, [field]: '' }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const result = transactionSchema.safeParse({
      ...values,
      amount: parseFloat(values.amount),
    })
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      result.error.issues.forEach((err: { path: PropertyKey[]; message: string }) => {
        const field = err.path[0]?.toString()
        if (field) fieldErrors[field] = err.message
      })
      setErrors(fieldErrors)
      return
    }
    onSubmit(result.data)
  }

  const inputStyle = {
    width: '100%',
    padding: '0.4rem',
    marginTop: '0.25rem',
    boxSizing: 'border-box' as const,
  }
  const errStyle = { color: '#dc3545', fontSize: '0.8rem' }

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
    >
      <div>
        <label htmlFor="amount">Amount *</label>
        <input
          id="amount"
          type="number"
          step="0.01"
          min="0.01"
          value={values.amount}
          onChange={(e) => set('amount', e.target.value)}
          style={inputStyle}
        />
        {errors.amount && <p style={errStyle}>{errors.amount}</p>}
      </div>
      <div>
        <label htmlFor="date">Date *</label>
        <input
          id="date"
          type="date"
          value={values.date}
          onChange={(e) => set('date', e.target.value)}
          style={inputStyle}
        />
        {errors.date && <p style={errStyle}>{errors.date}</p>}
      </div>
      <div>
        <label htmlFor="description">Description</label>
        <input
          id="description"
          type="text"
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
          style={inputStyle}
        />
      </div>
      <div>
        <label htmlFor="category">Category *</label>
        <select
          id="category"
          value={values.category}
          onChange={(e) => set('category', e.target.value)}
          style={inputStyle}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {errors.category && <p style={errStyle}>{errors.category}</p>}
      </div>
      <div>
        <label htmlFor="type">Type *</label>
        <select
          id="type"
          value={values.type}
          onChange={(e) => set('type', e.target.value)}
          style={inputStyle}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        {errors.type && <p style={errStyle}>{errors.type}</p>}
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  )
}
