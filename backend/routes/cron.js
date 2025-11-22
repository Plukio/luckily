import express from 'express'
import { checkLotteryResults } from '../services/lotteryChecker.js'

const router = express.Router()

// Manual trigger for result checking (for testing)
router.post('/check-results', async (req, res) => {
  try {
    console.log('🔄 Manual trigger: Checking lottery results...')
    await checkLotteryResults()
    res.json({ 
      message: 'Lottery result check completed successfully',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error in manual result check:', error)
    res.status(500).json({ 
      message: 'Error checking results', 
      error: error.message 
    })
  }
})

export default router

