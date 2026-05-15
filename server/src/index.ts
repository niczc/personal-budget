import express from 'express'
import healthRouter from './routes/health'

const app = express()
const PORT = 3000

app.use(express.json())
app.use('/api/health', healthRouter)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})

export { app }
