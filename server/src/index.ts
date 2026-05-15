import express from 'express'
import healthRouter from './routes/health'
import transactionsRouter from './routes/transactions'

const app = express()
const PORT = 3000

app.use(express.json())
app.use('/api/health', healthRouter)
app.use('/api/transactions', transactionsRouter)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})

export { app }
