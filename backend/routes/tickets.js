import express from 'express'
import admin from '../config/firebase.js'
import { ticketsCollection, usersCollection, docToObject, docsToArray } from '../services/firestore.js'

const router = express.Router()

// Save a scanned ticket
router.post('/', async (req, res) => {
  try {
    const { ticket_number, draw_date, serial_number, raw_tracking_id, user_id } = req.body

    if (!ticket_number || !draw_date || !user_id) {
      return res.status(400).json({ 
        message: 'Missing required fields: ticket_number, draw_date, user_id' 
      })
    }

    // Ensure user exists
    const userRef = usersCollection.doc(user_id)
    const userDoc = await userRef.get()
    
    if (!userDoc.exists) {
      // Create user if doesn't exist
      await userRef.set({
        user_id,
        display_name: req.body.display_name || 'User',
        picture_url: req.body.picture_url || null,
        joined_on: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true })
    }

    // Parse draw_date
    const drawDate = new Date(draw_date)
    if (isNaN(drawDate.getTime())) {
      return res.status(400).json({ message: 'Invalid draw_date format' })
    }

    // Generate ticket_id
    const dateStr = drawDate.toISOString().split('T')[0].replace(/-/g, '')
    const ticket_id = `T${dateStr}_${ticket_number}`

    // Check if ticket already exists
    const existingQuery = await ticketsCollection
      .where('ticket_number', '==', ticket_number)
      .where('user_id', '==', user_id)
      .where('draw_date', '==', drawDate)
      .limit(1)
      .get()

    if (!existingQuery.empty) {
      const existingTicket = docToObject(existingQuery.docs[0])
      return res.status(409).json({ 
        message: 'Ticket already exists',
        ticket: existingTicket
      })
    }

    // Create ticket
    const ticketData = {
      ticket_id,
      ticket_number,
      draw_date: drawDate,
      serial_number: serial_number || null,
      raw_tracking_id: raw_tracking_id || null,
      user_id,
      status: 'pending',
      reward_id: null,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    }

    const ticketRef = ticketsCollection.doc(ticket_id)
    await ticketRef.set(ticketData)

    const ticket = {
      ...ticketData,
      id: ticket_id,
      created_at: new Date(),
      updated_at: new Date()
    }

    res.status(201).json({
      message: 'Ticket saved successfully',
      ticket
    })
  } catch (error) {
    console.error('Error saving ticket:', error)
    res.status(500).json({ message: 'Internal server error', error: error.message })
  }
})

// Get user tickets
router.get('/', async (req, res) => {
  try {
    const { user_id } = req.query

    if (!user_id) {
      return res.status(400).json({ message: 'user_id is required' })
    }

    const snapshot = await ticketsCollection
      .where('user_id', '==', user_id)
      .orderBy('created_at', 'desc')
      .get()

    const tickets = docsToArray(snapshot)

    res.json({
      message: 'Tickets retrieved successfully',
      tickets
    })
  } catch (error) {
    console.error('Error fetching tickets:', error)
    res.status(500).json({ message: 'Internal server error', error: error.message })
  }
})

// Get single ticket
router.get('/:ticketId', async (req, res) => {
  try {
    const { ticketId } = req.params
    
    // Try by ticket_id first
    let snapshot = await ticketsCollection
      .where('ticket_id', '==', ticketId)
      .limit(1)
      .get()

    let ticketDoc = snapshot.empty ? null : snapshot.docs[0]

    // If not found, try by document ID
    if (!ticketDoc) {
      const docRef = ticketsCollection.doc(ticketId)
      const doc = await docRef.get()
      if (doc.exists) {
        ticketDoc = doc
      }
    }

    if (!ticketDoc || !ticketDoc.exists) {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    const ticket = docToObject(ticketDoc)
    res.json({ ticket })
  } catch (error) {
    console.error('Error fetching ticket:', error)
    res.status(500).json({ message: 'Internal server error', error: error.message })
  }
})

export default router
