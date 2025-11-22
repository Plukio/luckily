# Firebase Setup Guide

Quick guide to set up Firebase Firestore for LuckyBooster.

## 🚀 Step 1: Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Sign in with your Google account
3. Click **"Add project"** or **"Create a project"**
4. Enter project name: **"LuckyBooster"**
5. Click **"Continue"**
6. (Optional) Disable Google Analytics for MVP
7. Click **"Create project"**
8. Wait ~30 seconds, then click **"Continue"**

## 🗄️ Step 2: Enable Firestore Database

1. In Firebase Console, click **"Build"** → **"Firestore Database"**
2. Click **"Create database"**
3. Choose **"Start in test mode"** (for MVP)
   - ⚠️ For production, set up proper security rules
4. Select **Cloud Firestore location** (choose closest to your users)
   - Recommended: `asia-southeast1` (Singapore) for Thai users
5. Click **"Enable"**
6. Wait ~1 minute for database creation

## 🔑 Step 3: Create Service Account

1. Click the **gear icon** (⚙️) → **"Project settings"**
2. Go to **"Service accounts"** tab
3. Click **"Generate new private key"**
4. Click **"Generate key"** in the confirmation popup
5. A JSON file will download - **SAVE THIS FILE SECURELY**
   - ⚠️ This file contains sensitive credentials
   - Don't commit it to Git!

## 📋 Step 4: Configure Environment Variables

You have two options:

### Option A: Use Service Account JSON (Recommended)

1. Open the downloaded JSON file
2. Copy the entire JSON content
3. Set as environment variable:
   ```bash
   FIREBASE_SERVICE_ACCOUNT='{"type":"service_account","project_id":"...",...}'
   ```
   - Paste the entire JSON as a single string
   - Keep all quotes and formatting

### Option B: Use Individual Credentials

Extract from the JSON file:

```bash
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
```

**Important:** For `FIREBASE_PRIVATE_KEY`:
- Include the `\n` characters (newlines)
- Keep the quotes around the entire key
- The key should look like: `"-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n"`

## 🧪 Step 5: Test Connection

1. Add environment variables to `backend/.env`
2. Run backend:
   ```bash
   cd backend
   npm run dev
   ```
3. You should see: `✅ Firebase Admin initialized`
4. Test by seeding rewards:
   ```bash
   npm run seed:rewards
   ```
5. Check Firebase Console → Firestore Database
6. You should see collections: `rewards`, `tickets`, `users`, `ticket_rewards`

## 🔒 Step 6: Security Rules (For Production)

For MVP, test mode is fine. For production, update Firestore rules:

1. Go to Firestore Database → **"Rules"** tab
2. Replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Tickets - users can only access their own tickets
    match /tickets/{ticketId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        resource.data.user_id == request.auth.uid;
    }
    
    // Rewards - users can only read their own rewards
    match /rewards/{rewardId} {
      allow read: if request.auth != null && 
        resource.data.user_id == request.auth.uid;
      allow write: if false; // Only backend can write
    }
    
    // Ticket rewards - read only
    match /ticket_rewards/{docId} {
      allow read: if request.auth != null;
      allow write: if false; // Only backend can write
    }
  }
}
```

**Note:** For MVP with LINE authentication, you may want to keep test mode and handle security at the API level.

## 💰 Firebase Free Tier Limits

Firebase Spark (Free) Plan includes:
- **50,000 reads/day**
- **20,000 writes/day**
- **20,000 deletes/day**
- **1 GB storage**

This is sufficient for MVP and small-scale usage.

## 🚨 Troubleshooting

### "Firebase Admin initialization error"
- Check JSON format is correct
- Verify all required fields in service account JSON
- Ensure private key includes `\n` characters

### "Permission denied"
- Check Firestore is enabled
- Verify service account has proper permissions
- Check security rules (if not in test mode)

### "Project not found"
- Verify `FIREBASE_PROJECT_ID` matches your project
- Check project exists in Firebase Console

## 📚 Next Steps

- [ ] Firebase project created
- [ ] Firestore enabled
- [ ] Service account JSON downloaded
- [ ] Environment variables configured
- [ ] Connection tested
- [ ] Sample data seeded

---

**Ready to deploy?** See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment.

