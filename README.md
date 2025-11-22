# LuckyBooster - Thai Lottery Ticket Scanner

LIFF web app for scanning Thai lottery tickets via QR → storing them → auto-check results → reward losing tickets with vouchers.

## 🏗️ Project Structure

```
lotter_project/
├── frontend/              # LIFF React App
│   ├── src/
│   │   ├── pages/         # ScanTicket, MyTickets, MyRewards
│   │   ├── components/    # Navigation, Loading
│   │   └── services/      # API client
│   └── package.json
├── backend/               # Node.js/Express API
│   ├── models/            # User, Ticket, Reward, TicketReward
│   ├── routes/            # API routes
│   ├── services/          # Lottery checker, LINE messaging
│   ├── scripts/           # Seed scripts
│   └── server.js
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- LINE Developer Account with:
  - LIFF App created
  - Messaging API enabled
  - Channel Access Token

### Installation

```bash
# 1. Install all dependencies
npm run install:all

# 2. Set up environment variables
# Copy .env.example files and fill in your values
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env

# 3. Set up Firebase (see SETUP.md for details)
# - Create Firebase project
# - Enable Firestore Database
# - Download service account JSON

# 4. Seed sample rewards (optional)
cd backend
node scripts/seedRewards.js

# 5. Run development servers
# Terminal 1: Backend
npm run dev:backend   # Runs on port 5000

# Terminal 2: Frontend
npm run dev:frontend  # Runs on port 3000
```

## 📋 Environment Variables

### Frontend (`frontend/.env`)

```env
VITE_LIFF_ID=your_liff_id_from_line_developers
VITE_API_URL=http://localhost:5000/api
```

### Backend (`backend/.env`)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/luckybooster
# Or MongoDB Atlas: mongodb+srv://user:pass@cluster.mongodb.net/luckybooster

LINE_CHANNEL_ACCESS_TOKEN=your_channel_access_token
LINE_CHANNEL_SECRET=your_channel_secret
LIFF_ID=your_liff_id_from_line_developers
```

## 🔥 Features

- ✅ **LINE LIFF User Onboarding** - Automatic login via LINE
- ✅ **QR Code Ticket Scanning** - Scan Thai lottery ticket QR codes
- ✅ **Ticket Management Dashboard** - View all scanned tickets with sorting
- ✅ **Auto Result Checker** - Cron job checks results on 1st and 16th
- ✅ **Reward Engine** - Automatically assigns vouchers to losing tickets
- ✅ **LINE Reward Notifications** - Sends reward messages via LINE

## 📱 LINE Developer Setup

### 1. Create LINE Channel

1. Go to [LINE Developers Console](https://developers.line.biz/)
2. Create a new Provider
3. Create a new Channel (Messaging API)
4. Note your **Channel Access Token** and **Channel Secret**

### 2. Create LIFF App

1. In your Channel, go to "LIFF" tab
2. Click "Add" to create a new LIFF app
3. Set:
   - **LIFF app name**: LuckyBooster
   - **Size**: Full
   - **Endpoint URL**: `https://your-domain.com` (or `http://localhost:3000` for dev)
   - **Scope**: profile, openid
4. Note your **LIFF ID**

### 3. Configure Webhook (for production)

1. In Channel settings, set Webhook URL
2. Enable webhook (if using webhook events)

## 🎯 API Endpoints

### Tickets

- `POST /api/tickets` - Save scanned ticket

  ```json
  {
    "ticket_number": "123456",
    "draw_date": "2025-01-01",
    "serial_number": "17-0555769-12",
    "user_id": "U1234567890"
  }
  ```

- `GET /api/tickets?user_id=U1234567890` - Get user tickets
- `GET /api/tickets/:ticketId` - Get single ticket

### Rewards

- `GET /api/rewards?user_id=U1234567890` - Get user rewards
- `GET /api/rewards/:rewardId` - Get single reward
- `POST /api/rewards` - Create reward (admin)

### Cron

- `POST /api/cron/check-results` - Manually trigger result checking

## 🗄️ Database Schema

### Users

```javascript
{
  user_id: String (LINE User ID),
  display_name: String,
  picture_url: String,
  joined_on: Date
}
```

### Tickets

```javascript
{
  ticket_id: String,
  ticket_number: String,
  draw_date: Date,
  serial_number: String,
  user_id: String,
  status: 'pending' | 'won' | 'lost',
  reward_id: String,
  created_at: Date
}
```

### Rewards

```javascript
{
  reward_id: String,
  platform: String,
  title: String,
  value_amount: Number,
  code: String,
  expires_on: Date,
  user_id: String,
  ticket_id: String,
  assigned_on: Date
}
```

## 🔄 How It Works

1. **User scans ticket** → QR code parsed → Ticket saved to database
2. **On draw date (1st/16th)** → Cron job runs at 9:00 PM
3. **Result checking** → Fetches official results → Compares tickets
4. **Reward assignment** → Losing tickets get vouchers → LINE notification sent

## 🧪 Testing

### Manual Result Check

```bash
curl -X POST http://localhost:5000/api/cron/check-results
```

### Seed Test Rewards

```bash
cd backend
node scripts/seedRewards.js
```

## 📝 Lottery API Integration

The `backend/services/lotteryApi.js` file contains a placeholder for fetching lottery results. You need to:

1. Find a Thai Lottery API or scraping service
2. Update `fetchLotteryResults()` function
3. Ensure response format matches expected structure

Example structure:

```javascript
{
  draw_date: "2025-01-01",
  main: ["123456"],           // 1st prize
  tier_2_5: ["123450", ...],  // 2nd-5th prizes
  front3: ["123"],            // Front 3 digits
  back3: ["456"],             // Back 3 digits
  last2: ["56"]               // Last 2 digits
}
```

## 🚢 Deployment

**📖 For detailed deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)**

### Quick Overview

**Frontend (Vercel/Netlify)**

1. Build: `cd frontend && npm run build`
2. Deploy `dist/` folder
3. Set environment variables in hosting platform

**Backend (Railway/Heroku/AWS)**

1. Set environment variables
2. Ensure MongoDB connection (use MongoDB Atlas)
3. Deploy with process manager

**Cron Jobs**

- Use platform cron (Heroku Scheduler, AWS EventBridge)
- Or external service (Cron-job.org)
- Or keep server running with node-cron

**LINE Configuration**

- Update LIFF app endpoint URL to production frontend URL
- Update webhook URL if using webhooks

## 📄 License

MIT
