import express from 'express'
import admin from '../config/firebase.js'
import { rewardsCollection, ticketRewardsCollection, docToObject, docsToArray } from '../services/firestore.js'

const router = express.Router()

// Get user rewards
router.get('/', async (req, res) => {
  try {
    const { user_id } = req.query

    if (!user_id) {
      return res.status(400).json({ message: 'user_id is required' })
    }

    const snapshot = await rewardsCollection
      .where('user_id', '==', user_id)
      .orderBy('assigned_on', 'desc')
      .get()

    const rewards = docsToArray(snapshot)

    res.json({
      message: 'Rewards retrieved successfully',
      rewards
    })
  } catch (error) {
    console.error('Error fetching rewards:', error)
    res.status(500).json({ message: 'Internal server error', error: error.message })
  }
})

// Get single reward
router.get('/:rewardId', async (req, res) => {
  try {
    const { rewardId } = req.params
    
    // Try by reward_id first
    let snapshot = await rewardsCollection
      .where('reward_id', '==', rewardId)
      .limit(1)
      .get()

    let rewardDoc = snapshot.empty ? null : snapshot.docs[0]

    // If not found, try by document ID
    if (!rewardDoc) {
      const docRef = rewardsCollection.doc(rewardId)
      const doc = await docRef.get()
      if (doc.exists) {
        rewardDoc = doc
      }
    }

    if (!rewardDoc || !rewardDoc.exists) {
      return res.status(404).json({ message: 'Reward not found' })
    }

    const reward = docToObject(rewardDoc)
    res.json({ reward })
  } catch (error) {
    console.error('Error fetching reward:', error)
    res.status(500).json({ message: 'Internal server error', error: error.message })
  }
})

// Admin: Create reward (for testing/manual creation)
router.post('/', async (req, res) => {
  try {
    const { platform, title, value_amount, code, expires_on } = req.body

    if (!platform || !title || !code || !expires_on) {
      return res.status(400).json({ 
        message: 'Missing required fields: platform, title, code, expires_on' 
      })
    }

    const reward_id = `R${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const rewardData = {
      reward_id,
      reward_type: 'voucher',
      platform,
      title,
      value_amount: value_amount || 0,
      code,
      expires_on: new Date(expires_on),
      is_claimed: false,
      user_id: null,
      ticket_id: null,
      assigned_on: null,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    }

    const rewardRef = rewardsCollection.doc(reward_id)
    await rewardRef.set(rewardData)

    const reward = {
      ...rewardData,
      id: reward_id,
      created_at: new Date(),
      updated_at: new Date()
    }

    res.status(201).json({
      message: 'Reward created successfully',
      reward
    })
  } catch (error) {
    console.error('Error creating reward:', error)
    res.status(500).json({ message: 'Internal server error', error: error.message })
  }
})

export default router
