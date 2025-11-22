import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import cron from 'node-cron'
import './config/firebase.js' // Initialize Firebase
import ticketRoutes from './routes/tickets.js'
import rewardRoutes from './routes/rewards.js'
import cronRoutes from './routes/cron.js'
import { checkLotteryResults } from './services/lotteryChecker.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/tickets', ticketRoutes)
app.use('/api/rewards', rewardRoutes)
app.use('/api/cron', cronRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Cron job: Check lottery results on 1st and 16th of each month at 9:00 PM
cron.schedule('0 21 1,16 * *', async () => {
  console.log('🔄 Running scheduled lottery result check...')
  try {
    await checkLotteryResults()
    console.log('✅ Lottery result check completed')
  } catch (error) {
    console.error('❌ Error in lottery result check:', error)
  }
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📅 Cron job scheduled for 1st and 16th at 9:00 PM`)
})

