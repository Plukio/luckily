import { useState, useEffect } from 'react'
import { rewardService } from '../services/api'
import Loading from '../components/Loading'
import './MyRewards.css'

function MyRewards({ user }) {
  const [rewards, setRewards] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user?.userId) {
      fetchRewards()
    }
  }, [user])

  const fetchRewards = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await rewardService.getUserRewards(user.userId)
      setRewards(data.rewards || [])
    } catch (err) {
      console.error('Fetch error:', err)
      setError(err.response?.data?.message || 'Failed to load rewards')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Code copied to clipboard!')
    }).catch(() => {
      alert('Failed to copy. Please copy manually.')
    })
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const isExpired = (expiresOn) => {
    if (!expiresOn) return false
    return new Date(expiresOn) < new Date()
  }

  if (loading) {
    return <Loading message="Loading rewards..." />
  }

  return (
    <div className="my-rewards">
      <div className="rewards-header">
        <h1>My Rewards</h1>
        <p className="rewards-subtitle">Your voucher codes from losing tickets</p>
      </div>

      {error && (
        <div className="error-banner">
          <p>❌ {error}</p>
          <button onClick={fetchRewards}>Retry</button>
        </div>
      )}

      {rewards.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🎁</span>
          <p>No rewards yet</p>
          <p className="empty-hint">
            When your tickets don't win, you'll receive reward vouchers here!
          </p>
        </div>
      ) : (
        <div className="rewards-list">
          {rewards.map((reward) => {
            const expired = isExpired(reward.expires_on)
            return (
              <div 
                key={reward.reward_id || reward._id} 
                className={`reward-card ${expired ? 'expired' : ''}`}
              >
                <div className="reward-header">
                  <div className="reward-type">
                    <span className="reward-icon">🎫</span>
                    <div>
                      <h3>{reward.title || reward.platform || 'Voucher'}</h3>
                      <p className="reward-amount">
                        {reward.value_amount ? `฿${reward.value_amount}` : 'Voucher'}
                      </p>
                    </div>
                  </div>
                  {expired && <span className="expired-badge">Expired</span>}
                </div>

                <div className="reward-code-section">
                  <label className="code-label">Voucher Code:</label>
                  <div className="code-display">
                    <span className="code-value">{reward.code}</span>
                    <button 
                      className="copy-button"
                      onClick={() => copyToClipboard(reward.code)}
                      disabled={expired}
                    >
                      📋 Copy
                    </button>
                  </div>
                </div>

                <div className="reward-footer">
                  <div className="footer-item">
                    <span className="footer-label">Expires:</span>
                    <span className={`footer-value ${expired ? 'expired-text' : ''}`}>
                      {formatDate(reward.expires_on)}
                    </span>
                  </div>
                  {reward.assigned_on && (
                    <div className="footer-item">
                      <span className="footer-label">Received:</span>
                      <span className="footer-value">
                        {formatDate(reward.assigned_on)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyRewards

