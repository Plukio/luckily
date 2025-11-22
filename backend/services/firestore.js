import { db } from '../config/firebase.js'

/**
 * Firestore helper functions for collections
 */

// Users collection
export const usersCollection = db.collection('users')

// Tickets collection
export const ticketsCollection = db.collection('tickets')

// Rewards collection
export const rewardsCollection = db.collection('rewards')

// TicketRewards collection
export const ticketRewardsCollection = db.collection('ticket_rewards')

/**
 * Helper: Convert Firestore timestamp to Date
 */
export function convertTimestamp(timestamp) {
  if (!timestamp) return null
  if (timestamp.toDate) return timestamp.toDate()
  if (timestamp instanceof Date) return timestamp
  return new Date(timestamp)
}

/**
 * Helper: Convert Firestore document to plain object
 */
export function docToObject(doc) {
  if (!doc.exists) return null
  const data = doc.data()
  return {
    id: doc.id,
    ...data,
    created_at: convertTimestamp(data.created_at),
    updated_at: convertTimestamp(data.updated_at),
    draw_date: convertTimestamp(data.draw_date),
    expires_on: convertTimestamp(data.expires_on),
    assigned_on: convertTimestamp(data.assigned_on),
    joined_on: convertTimestamp(data.joined_on)
  }
}

/**
 * Helper: Convert multiple documents to array
 */
export function docsToArray(snapshot) {
  return snapshot.docs.map(doc => docToObject(doc))
}

