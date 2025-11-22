import axios from 'axios'

const LINE_MESSAGING_API = 'https://api.line.me/v2/bot/message/push'
const CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN

/**
 * Send reward notification to user via LINE
 */
export async function sendRewardNotification(userId, ticket, reward) {
  try {
    if (!CHANNEL_ACCESS_TOKEN) {
      console.warn('⚠️ LINE_CHANNEL_ACCESS_TOKEN not configured. Skipping notification.')
      return
    }

    const drawDate = new Date(ticket.draw_date)
    const drawDateStr = drawDate.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short'
    })

    const expiresDate = new Date(reward.expires_on)
    const expiresStr = expiresDate.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })

    // Format message
    const message = {
      to: userId,
      messages: [
        {
          type: 'text',
          text: `🎟️ Ticket ${ticket.ticket_number} (${drawDateStr} Draw)\n\nYou did NOT win, but here's your reward!\n\n💚 ${reward.title} — Code: ${reward.code}\n\n📅 Expires: ${expiresStr}`
        },
        {
          type: 'flex',
          altText: 'Your Reward Voucher',
          contents: {
            type: 'bubble',
            header: {
              type: 'box',
              layout: 'vertical',
              contents: [
                {
                  type: 'text',
                  text: '🎁 Your Reward!',
                  weight: 'bold',
                  size: 'xl',
                  color: '#ffffff'
                }
              ],
              backgroundColor: '#667eea',
              paddingAll: '20px'
            },
            body: {
              type: 'box',
              layout: 'vertical',
              contents: [
                {
                  type: 'text',
                  text: reward.title,
                  weight: 'bold',
                  size: 'lg',
                  margin: 'md'
                },
                {
                  type: 'text',
                  text: `Value: ฿${reward.value_amount}`,
                  size: 'sm',
                  color: '#666666',
                  margin: 'sm'
                },
                {
                  type: 'separator',
                  margin: 'xl'
                },
                {
                  type: 'box',
                  layout: 'vertical',
                  margin: 'xl',
                  spacing: 'sm',
                  contents: [
                    {
                      type: 'text',
                      text: 'Voucher Code',
                      size: 'xs',
                      color: '#aaaaaa'
                    },
                    {
                      type: 'text',
                      text: reward.code,
                      size: 'xl',
                      weight: 'bold',
                      color: '#667eea',
                      wrap: true
                    }
                  ]
                },
                {
                  type: 'text',
                  text: `Expires: ${expiresStr}`,
                  size: 'xs',
                  color: '#aaaaaa',
                  margin: 'md'
                }
              ]
            },
            footer: {
              type: 'box',
              layout: 'vertical',
              spacing: 'sm',
              contents: [
                {
                  type: 'button',
                  style: 'primary',
                  height: 'sm',
                  action: {
                    type: 'uri',
                    label: 'View in App',
                    uri: `https://liff.line.me/${process.env.LIFF_ID}/rewards`
                  },
                  color: '#667eea'
                }
              ],
              flex: 0
            }
          }
        }
      ]
    }

    const response = await axios.post(LINE_MESSAGING_API, message, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CHANNEL_ACCESS_TOKEN}`
      }
    })

    console.log(`✅ Reward notification sent to user ${userId}`)
    return response.data
  } catch (error) {
    console.error('Error sending LINE notification:', error.response?.data || error.message)
    // Don't throw - notification failure shouldn't break the reward assignment
    return null
  }
}

