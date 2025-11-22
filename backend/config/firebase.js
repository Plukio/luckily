import admin from 'firebase-admin'
import dotenv from 'dotenv'

dotenv.config()

// Initialize Firebase Admin
if (!admin.apps.length) {
  try {
    // Option 1: Use service account JSON (recommended for production)
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      })
    }
    // Option 2: Use individual environment variables
    else if (process.env.FIREBASE_PROJECT_ID) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL
        })
      })
    }
    // Option 3: Use default credentials (for Firebase hosting/Cloud Functions)
    else {
      admin.initializeApp()
    }
    
    console.log('✅ Firebase Admin initialized')
  } catch (error) {
    console.error('❌ Firebase initialization error:', error)
    throw error
  }
}

export const db = admin.firestore()
export default admin

