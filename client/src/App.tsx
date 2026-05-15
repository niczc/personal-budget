import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import TransactionsPage from './pages/TransactionsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="*" element={<Navigate to="/transactions" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
