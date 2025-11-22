import { Link, useLocation } from 'react-router-dom'
import './Navigation.css'

function Navigation() {
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bottom-nav">
      <Link to="/scan" className={`nav-item ${isActive('/scan') ? 'active' : ''}`}>
        <span className="nav-icon">📷</span>
        <span className="nav-label">Scan</span>
      </Link>
      <Link to="/tickets" className={`nav-item ${isActive('/tickets') ? 'active' : ''}`}>
        <span className="nav-icon">🎟️</span>
        <span className="nav-label">My Tickets</span>
      </Link>
      <Link to="/rewards" className={`nav-item ${isActive('/rewards') ? 'active' : ''}`}>
        <span className="nav-icon">🎁</span>
        <span className="nav-label">Rewards</span>
      </Link>
    </nav>
  )
}

export default Navigation

