import { useState, useEffect } from 'react'
import liff from '@line/liff'
import { ticketService } from '../services/api'
import Loading from '../components/Loading'
import './ScanTicket.css'

function ScanTicket({ user }) {
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user?.userId) {
      localStorage.setItem('line_user_id', user.userId)
    }
  }, [user])

  const handleScan = async () => {
    try {
      setScanning(true)
      setError(null)
      setResult(null)

      if (!liff.scanCode) {
        throw new Error('QR scanning is not available in this environment')
      }

      const scanResult = await liff.scanCode()
      
      if (!scanResult?.value) {
        throw new Error('No QR code data found')
      }

      // Parse QR code data (Thai Lottery format)
      const ticketData = parseQRData(scanResult.value)
      setResult(ticketData)
    } catch (err) {
      console.error('Scan error:', err)
      setError(err.message || 'Failed to scan QR code')
    } finally {
      setScanning(false)
    }
  }

  const parseQRData = (qrString) => {
    // Thai Lottery QR format example: 
    // "DrawDate:2025-01-01,TicketNumber:123456,SerialNumber:17-0555769-12,RawTrackingID:ABC123"
    // Or JSON format: {"DrawDate":"2025-01-01","TicketNumber":"123456",...}
    
    try {
      // Try JSON first
      const jsonData = JSON.parse(qrString)
      return {
        ticket_number: jsonData.TicketNumber || jsonData.ticket_number,
        draw_date: jsonData.DrawDate || jsonData.draw_date,
        serial_number: jsonData.SerialNumber || jsonData.serial_number,
        raw_tracking_id: jsonData.RawTrackingID || jsonData.raw_tracking_id
      }
    } catch {
      // Try key-value format
      const data = {}
      qrString.split(',').forEach(item => {
        const [key, value] = item.split(':')
        if (key && value) {
          const cleanKey = key.trim().toLowerCase()
          if (cleanKey === 'ticketnumber' || cleanKey === 'ticket_number') {
            data.ticket_number = value.trim()
          } else if (cleanKey === 'drawdate' || cleanKey === 'draw_date') {
            data.draw_date = value.trim()
          } else if (cleanKey === 'serialnumber' || cleanKey === 'serial_number') {
            data.serial_number = value.trim()
          } else if (cleanKey === 'rawtrackingid' || cleanKey === 'raw_tracking_id') {
            data.raw_tracking_id = value.trim()
          }
        }
      })
      return data
    }
  }

  const handleSave = async () => {
    if (!result || !user?.userId) return

    try {
      setSaving(true)
      setError(null)

      const ticketData = {
        ...result,
        user_id: user.userId
      }

      await ticketService.saveTicket(ticketData)
      
      // Show success and reset
      alert('Ticket saved successfully!')
      setResult(null)
    } catch (err) {
      console.error('Save error:', err)
      setError(err.response?.data?.message || 'Failed to save ticket')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="scan-ticket">
      <div className="scan-header">
        <h1>Scan Lottery Ticket</h1>
        <p>Scan the QR code on your Thai lottery ticket</p>
      </div>

      <div className="scan-content">
        {!result && !error && (
          <button 
            className="scan-button" 
            onClick={handleScan}
            disabled={scanning}
          >
            {scanning ? (
              <>
                <div className="scan-spinner"></div>
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <span className="scan-icon">📷</span>
                <span>Tap to Scan QR Code</span>
              </>
            )}
          </button>
        )}

        {error && (
          <div className="error-message">
            <p>❌ {error}</p>
            <button className="retry-button" onClick={handleScan}>
              Try Again
            </button>
          </div>
        )}

        {result && (
          <div className="scan-result">
            <h3>Ticket Scanned!</h3>
            <div className="ticket-info">
              <div className="info-row">
                <span className="label">Ticket Number:</span>
                <span className="value">{result.ticket_number || 'N/A'}</span>
              </div>
              <div className="info-row">
                <span className="label">Draw Date:</span>
                <span className="value">{result.draw_date || 'N/A'}</span>
              </div>
              <div className="info-row">
                <span className="label">Serial Number:</span>
                <span className="value">{result.serial_number || 'N/A'}</span>
              </div>
            </div>
            <div className="action-buttons">
              <button 
                className="save-button" 
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Ticket'}
              </button>
              <button 
                className="cancel-button" 
                onClick={() => setResult(null)}
                disabled={saving}
              >
                Scan Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ScanTicket

