import { useEffect, useState } from 'react'
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import liff from '@line/liff'
import ScanTicket from './pages/ScanTicket'
import MyTickets from './pages/MyTickets'
import MyRewards from './pages/MyRewards'
import Navigation from './components/Navigation'
import Loading from './components/Loading'
import './App.css'

function App() {
  const [liffInitialized, setLiffInitialized] = useState(false)
  const [user, setUser] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const initLIFF = async () => {
      try {
        const liffId = import.meta.env.VITE_LIFF_ID
        if (!liffId) {
          throw new Error('LIFF ID is not configured')
        }

        await liff.init({ liffId })
        
        if (!liff.isLoggedIn()) {
          liff.login()
          return
        }

        const profile = await liff.getProfile()
        setUser({
          userId: profile.userId,
          displayName: profile.displayName,
          pictureUrl: profile.pictureUrl
        })
        setLiffInitialized(true)
      } catch (err) {
        console.error('LIFF initialization error:', err)
        setError(err.message)
        setLiffInitialized(true) // Still allow navigation for development
      }
    }

    initLIFF()
  }, [])

  if (!liffInitialized) {
    return <Loading message="Initializing..." />
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <p className="error-note">Make sure LIFF ID is configured correctly</p>
      </div>
    )
  }

  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<Navigate to="/scan" replace />} />
          <Route path="/scan" element={<ScanTicket user={user} />} />
          <Route path="/tickets" element={<MyTickets user={user} />} />
          <Route path="/rewards" element={<MyRewards user={user} />} />
        </Routes>
        <Navigation />
      </div>
    </Router>
  )
}

export default App

