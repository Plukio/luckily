import axios from 'axios'

const API_URL = 'http://localhost:5000/api'

/**
 * Test script for API endpoints
 */
async function testAPI() {
  const testUserId = 'U1234567890'
  const testTicket = {
    ticket_number: '123456',
    draw_date: '2025-01-16',
    serial_number: '17-0555769-12',
    user_id: testUserId
  }

  try {
    console.log('🧪 Testing API endpoints...\n')

    // Test 1: Health check
    console.log('1. Health check...')
    const health = await axios.get(`${API_URL}/health`)
    console.log('✅', health.data, '\n')

    // Test 2: Create ticket
    console.log('2. Creating ticket...')
    try {
      const ticketRes = await axios.post(`${API_URL}/tickets`, testTicket)
      console.log('✅ Ticket created:', ticketRes.data.ticket.ticket_id, '\n')
    } catch (err) {
      if (err.response?.status === 409) {
        console.log('⚠️ Ticket already exists\n')
      } else {
        throw err
      }
    }

    // Test 3: Get user tickets
    console.log('3. Getting user tickets...')
    const ticketsRes = await axios.get(`${API_URL}/tickets?user_id=${testUserId}`)
    console.log('✅ Found', ticketsRes.data.tickets.length, 'tickets\n')

    // Test 4: Get user rewards
    console.log('4. Getting user rewards...')
    const rewardsRes = await axios.get(`${API_URL}/rewards?user_id=${testUserId}`)
    console.log('✅ Found', rewardsRes.data.rewards.length, 'rewards\n')

    console.log('✅ All tests passed!')
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message)
    process.exit(1)
  }
}

testAPI()

