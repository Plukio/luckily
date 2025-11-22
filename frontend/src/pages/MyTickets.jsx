import { useState, useEffect } from 'react'
import { ticketService } from '../services/api'
import Loading from '../components/Loading'
import './MyTickets.css'

function MyTickets({ user }) {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sortBy, setSortBy] = useState('draw_date')

  useEffect(() => {
    if (user?.userId) {
      fetchTickets()
    }
  }, [user])

  const fetchTickets = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await ticketService.getUserTickets(user.userId)
      setTickets(data.tickets || [])
    } catch (err) {
      console.error('Fetch error:', err)
      setError(err.response?.data?.message || 'Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }

  const sortedTickets = [...tickets].sort((a, b) => {
    switch (sortBy) {
      case 'draw_date':
        return new Date(b.draw_date) - new Date(a.draw_date)
      case 'status':
        const statusOrder = { won: 1, pending: 2, lost: 3 }
        return (statusOrder[a.status] || 99) - (statusOrder[b.status] || 99)
      case 'ticket_number':
        return a.ticket_number.localeCompare(b.ticket_number)
      default:
        return 0
    }
  })

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'short',
      year: 'numeric'
    })
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (status) => {
    const badges = {
      pending: { text: 'Pending', class: 'status-pending' },
      won: { text: 'Won', class: 'status-won' },
      lost: { text: 'Lost', class: 'status-lost' }
    }
    return badges[status] || badges.pending
  }

  if (loading) {
    return <Loading message="Loading tickets..." />
  }

  return (
    <div className="my-tickets">
      <div className="tickets-header">
        <h1>My Tickets</h1>
        <div className="sort-control">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="draw_date">📅 Draw Date</option>
            <option value="status">🏆 Result</option>
            <option value="ticket_number">🔢 Ticket Number</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <p>❌ {error}</p>
          <button onClick={fetchTickets}>Retry</button>
        </div>
      )}

      {tickets.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🎟️</span>
          <p>No tickets scanned yet</p>
          <p className="empty-hint">Scan your first ticket to get started!</p>
        </div>
      ) : (
        <div className="tickets-list">
          {sortedTickets.map((ticket) => {
            const statusBadge = getStatusBadge(ticket.status)
            return (
              <div key={ticket.ticket_id || ticket._id} className="ticket-card">
                <div className="ticket-header">
                  <div className="ticket-number">
                    <span className="number-label">Ticket</span>
                    <span className="number-value">{ticket.ticket_number}</span>
                  </div>
                  <span className={`status-badge ${statusBadge.class}`}>
                    {statusBadge.text}
                  </span>
                </div>
                <div className="ticket-details">
                  <div className="detail-item">
                    <span className="detail-label">Draw Date:</span>
                    <span className="detail-value">{formatDate(ticket.draw_date)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Reward Status:</span>
                    <span className="detail-value">
                      {ticket.reward_id ? '✅ Claimed' : ticket.status === 'lost' ? '🎁 Available' : '—'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Scanned:</span>
                    <span className="detail-value">{formatDateTime(ticket.created_at)}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyTickets

