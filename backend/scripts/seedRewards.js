import './../config/firebase.js' // Initialize Firebase
import admin from '../config/firebase.js'
import { rewardsCollection } from '../services/firestore.js'

/**
 * Seed script to create sample rewards for testing
 */
async function seedRewards() {
  try {
    console.log('✅ Firebase initialized')

    // Clear existing unassigned rewards
    const snapshot = await rewardsCollection
      .where('user_id', '==', null)
      .get()
    
    const batch = admin.firestore().batch()
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref)
    })
    await batch.commit()
    console.log('🧹 Cleared existing unassigned rewards')

    // Create sample rewards
    const rewards = []
    for (let i = 0; i < 5; i++) {
      const reward_id = `R${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const code = `GRAB-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
      const expiresOn = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now

      rewards.push({
        reward_id,
        reward_type: 'voucher',
        platform: 'GRABFOOD',
        title: 'GrabFood ฿20',
        value_amount: 20,
        code,
        expires_on: expiresOn,
        is_claimed: false,
        user_id: null,
        ticket_id: null,
        assigned_on: null,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
        updated_at: admin.firestore.FieldValue.serverTimestamp()
      })
    }

    // Insert rewards
    const batch2 = admin.firestore().batch()
    rewards.forEach(reward => {
      const ref = rewardsCollection.doc(reward.reward_id)
      batch2.set(ref, reward)
    })
    await batch2.commit()

    console.log(`✅ Created ${rewards.length} sample rewards`)
    console.log('\n📋 Sample Reward Codes:')
    rewards.forEach((reward, index) => {
      console.log(`${index + 1}. ${reward.title} - ${reward.code}`)
    })

    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding rewards:', error)
    process.exit(1)
  }
}

seedRewards()
