# Setup Guide - LuckyBooster

Step-by-step guide to set up and run the LuckyBooster application.

## Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] MongoDB installed (or MongoDB Atlas account)
- [ ] LINE Developer account
- [ ] LINE Channel created
- [ ] LIFF App created

## Step 1: Install Dependencies

```bash
# From project root
npm run install:all
```

This installs dependencies for:
- Root package.json
- Frontend (React + Vite)
- Backend (Express + MongoDB)

## Step 2: LINE Developer Setup

### 2.1 Create LINE Channel

1. Go to https://developers.line.biz/
2. Sign in with your LINE account
3. Create a new **Provider** (if you don't have one)
4. Create a new **Channel** → Select **Messaging API**
5. Fill in channel information
6. After creation, note:
   - **Channel Access Token** (under "Messaging API" tab)
   - **Channel Secret** (under "Basic settings" tab)

### 2.2 Create LIFF App

1. In your Channel, go to **LIFF** tab
2. Click **Add** button
3. Fill in:
   - **LIFF app name**: `LuckyBooster`
   - **Size**: `Full`
   - **Endpoint URL**: 
     - Development: `http://localhost:3000`
     - Production: `https://your-domain.com`
   - **Scope**: Check `profile` and `openid`
4. Click **Add**
5. Note your **LIFF ID** (shown in the list)

## Step 3: Configure Environment Variables

### 3.1 Frontend Configuration

Create `frontend/.env`:

```env
VITE_LIFF_ID=your_liff_id_here
VITE_API_URL=http://localhost:5000/api
```

### 3.2 Backend Configuration

Create `backend/.env`:

```env
PORT=5000
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"...",...}
# OR use individual credentials:
# FIREBASE_PROJECT_ID=your-project-id
# FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
# FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
LINE_CHANNEL_ACCESS_TOKEN=your_channel_access_token_here
LINE_CHANNEL_SECRET=your_channel_secret_here
LIFF_ID=your_liff_id_here
```

**See [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) for detailed Firebase setup instructions.**

## Step 4: Set Up Firebase

1. Go to https://console.firebase.google.com/
2. Create a new project
3. Enable Firestore Database (test mode)
4. Go to Project Settings → Service accounts
5. Generate new private key (download JSON)
6. Copy JSON content to `FIREBASE_SERVICE_ACCOUNT` in `backend/.env`

**For detailed instructions, see [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)**

## Step 5: Seed Sample Rewards (Optional)

```bash
cd backend
npm run seed:rewards
```

This creates 5 sample GrabFood vouchers for testing.

## Step 6: Start Development Servers

### Terminal 1 - Backend
```bash
npm run dev:backend
```

You should see:
```
✅ MongoDB connected
🚀 Server running on port 5000
📅 Cron job scheduled for 1st and 16th at 9:00 PM
```

### Terminal 2 - Frontend
```bash
npm run dev:frontend
```

You should see:
```
VITE v5.x.x ready in xxx ms
➜  Local:   http://localhost:3000/
```

## Step 7: Test the Application

### 7.1 Open in LINE

1. Open LINE app on your phone
2. Add your bot as a friend (from Channel settings)
3. Send a message to your bot
4. Your bot should respond (if webhook configured)
5. Or open LIFF URL directly:
   - Go to Channel → LIFF tab
   - Click "Open LIFF app" button
   - Or use: `https://liff.line.me/YOUR_LIFF_ID`

### 7.2 Test QR Scanning

1. In the app, tap "Scan" button
2. Use LIFF QR scanner (works in LINE app)
3. Scan a test QR code (you can create one with test data)

### 7.3 Test Ticket Saving

For testing without QR scanner, you can manually create tickets via API:

```bash
curl -X POST http://localhost:5000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{
    "ticket_number": "123456",
    "draw_date": "2025-01-16",
    "serial_number": "17-0555769-12",
    "user_id": "U1234567890"
  }'
```

## Step 8: Configure Lottery Results API

The lottery results API needs to be configured in `backend/services/lotteryApi.js`.

**Options:**
1. Use a public Thai Lottery API
2. Web scraping (with proper permissions)
3. Manual entry for testing

For testing, you can manually set results in the `fetchLotteryResults()` function.

## Troubleshooting

### MongoDB Connection Error
- Check if MongoDB is running
- Verify `MONGODB_URI` is correct
- Check firewall settings

### LIFF Not Working
- Verify `VITE_LIFF_ID` is correct
- Check LIFF endpoint URL matches your frontend URL
- Ensure you're opening in LINE app (not browser)

### LINE Notifications Not Sending
- Verify `LINE_CHANNEL_ACCESS_TOKEN` is correct
- Check token hasn't expired
- Ensure Messaging API is enabled

### QR Scanner Not Available
- LIFF QR scanner only works in LINE app
- For browser testing, you may need to mock the scanner

## Next Steps

1. **Integrate Real Lottery API** - Update `lotteryApi.js`
2. **Deploy to Production** - Set up hosting for frontend and backend
3. **Configure Webhooks** - For LINE events (optional)
4. **Add More Reward Types** - Extend reward system
5. **Analytics** - Track user engagement

## Support

For issues or questions, check:
- LINE Developers Documentation: https://developers.line.biz/
- LIFF API Reference: https://developers.line.biz/en/docs/liff/
- MongoDB Documentation: https://docs.mongodb.com/

