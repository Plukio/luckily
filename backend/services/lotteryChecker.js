import admin from '../config/firebase.js'
import { ticketsCollection, rewardsCollection, ticketRewardsCollection, docToObject, docsToArray } from '../services/firestore.js'
import { sendRewardNotification } from './lineMessaging.js'
import { fetchLotteryResults } from './lotteryApi.js'

/**
 * Check lottery results for all pending tickets
 */
export async function checkLotteryResults() {
  try {
    // Get current date to determine which draw to check
    const today = new Date()
    const day = today.getDate()
    
    // Only check on 1st and 16th (draw dates)
    if (day !== 1 && day !== 16) {
      console.log('⚠️ Not a draw date. Skipping check.')
      return
    }

    // Get draw date (today)
    const drawDate = new Date(today.getFullYear(), today.getMonth(), day)
    drawDate.setHours(0, 0, 0, 0)
    const nextDay = new Date(drawDate)
    nextDay.setDate(nextDay.getDate() + 1)

    // Fetch official lottery results
    console.log(`📊 Fetching lottery results for ${drawDate.toISOString().split('T')[0]}...`)
    const results = await fetchLotteryResults(drawDate)

    if (!results || !results.main) {
      console.log('⚠️ No results available yet')
      return
    }

    // Find all pending tickets for this draw date
    const snapshot = await ticketsCollection
      .where('status', '==', 'pending')
      .where('draw_date', '>=', drawDate)
      .where('draw_date', '<', nextDay)
      .get()

    const pendingTickets = docsToArray(snapshot)

    console.log(`🎟️ Found ${pendingTickets.length} pending tickets to check`)

    let wonCount = 0
    let lostCount = 0

    for (const ticket of pendingTickets) {
      const isWinner = checkTicketWin(ticket.ticket_number, results)
      
      const ticketRef = ticketsCollection.doc(ticket.ticket_id || ticket.id)
      
      if (isWinner) {
        await ticketRef.update({
          status: 'won',
          updated_at: admin.firestore.FieldValue.serverTimestamp()
        })
        wonCount++
        console.log(`✅ Ticket ${ticket.ticket_number} WON!`)
      } else {
        await ticketRef.update({
          status: 'lost',
          updated_at: admin.firestore.FieldValue.serverTimestamp()
        })
        lostCount++
        console.log(`❌ Ticket ${ticket.ticket_number} lost`)

        // Assign reward to losing ticket
        await assignRewardToTicket(ticket)
      }
    }

    console.log(`📊 Results: ${wonCount} won, ${lostCount} lost`)
  } catch (error) {
    console.error('Error checking lottery results:', error)
    throw error
  }
}

/**
 * Check if a ticket number is a winner
 */
function checkTicketWin(ticketNumber, results) {
  if (!ticketNumber || ticketNumber.length !== 6) {
    return false
  }

  const ticket = ticketNumber

  // Check main prize (exact match)
  if (results.main && results.main.includes(ticket)) {
    return true
  }

  // Check tier 2-5 (last 3 digits match)
  const last3 = ticket.slice(-3)
  if (results.tier_2_5 && results.tier_2_5.some(winner => winner.slice(-3) === last3)) {
    return true
  }

  // Check front 3 digits
  const front3 = ticket.slice(0, 3)
  if (results.front3 && results.front3.includes(front3)) {
    return true
  }

  // Check back 3 digits
  if (results.back3 && results.back3.includes(last3)) {
    return true
  }

  // Check last 2 digits
  const last2 = ticket.slice(-2)
  if (results.last2 && results.last2.includes(last2)) {
    return true
  }

  return false
}

/**
 * Assign a reward to a losing ticket
 */
async function assignRewardToTicket(ticket) {
  try {
    // Check if reward already assigned
    if (ticket.reward_id) {
      console.log(`⚠️ Ticket ${ticket.ticket_id || ticket.id} already has a reward`)
      return
    }

    // Find an available reward (not assigned, not expired)
    const now = new Date()
    const snapshot = await rewardsCollection
      .where('user_id', '==', null)
      .where('is_claimed', '==', false)
      .where('expires_on', '>', now)
      .limit(1)
      .get()

    if (snapshot.empty) {
      console.log(`⚠️ No available rewards for ticket ${ticket.ticket_id || ticket.id}`)
      return
    }

    const availableReward = docToObject(snapshot.docs[0])
    const rewardRef = rewardsCollection.doc(availableReward.reward_id || availableReward.id)
    const ticketRef = ticketsCollection.doc(ticket.ticket_id || ticket.id)

    // Update ticket with reward_id
    await ticketRef.update({
      reward_id: availableReward.reward_id || availableReward.id,
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    })

    // Update reward with user and ticket info
    await rewardRef.update({
      user_id: ticket.user_id,
      ticket_id: ticket.ticket_id || ticket.id,
      assigned_on: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    })

    // Create ticket-reward relationship
    await ticketRewardsCollection.add({
      ticket_id: ticket.ticket_id || ticket.id,
      reward_id: availableReward.reward_id || availableReward.id,
      assigned_on: admin.firestore.FieldValue.serverTimestamp()
    })

    // Send LINE notification
    await sendRewardNotification(ticket.user_id, ticket, availableReward)

    console.log(`🎁 Reward ${availableReward.reward_id || availableReward.id} assigned to ticket ${ticket.ticket_id || ticket.id}`)
  } catch (error) {
    console.error('Error assigning reward:', error)
    throw error
  }
}
