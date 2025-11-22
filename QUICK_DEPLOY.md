# Quick Deployment Guide - TL;DR

Fastest way to get LuckyBooster live.

## 🚀 5-Minute Deployment

### 1. Firebase Setup (2 min)
1. Sign up: https://console.firebase.google.com/
2. Create new project
3. Enable Firestore Database (test mode)
4. Go to Project Settings → Service accounts
5. Generate new private key (download JSON)
6. Copy JSON content for environment variable

### 2. Backend - Railway (2 min)
1. Sign up: https://railway.app/ (GitHub login)
2. New Project → Deploy from GitHub
3. Select repo → Set root: `backend`
4. Add environment variables:
   ```
   FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"...",...}
   LINE_CHANNEL_ACCESS_TOKEN=...
   LINE_CHANNEL_SECRET=...
   LIFF_ID=...
   ```
5. Deploy → Copy URL

### 3. Frontend - Vercel (1 min)
1. Sign up: https://vercel.com/ (GitHub login)
2. Import project
3. Set root: `frontend`
4. Add environment variables:
   ```
   VITE_LIFF_ID=...
   VITE_API_URL=https://your-backend.railway.app/api
   ```
5. Deploy → Copy URL

### 4. Update LINE (1 min)
1. LINE Developers Console → LIFF tab
2. Update endpoint URL to Vercel URL
3. Save

### 5. Setup Cron (Optional)
Use https://cron-job.org/:
- URL: `https://your-backend.railway.app/api/cron/check-results`
- Schedule: `0 21 1,16 * *` (9 PM on 1st and 16th)
- Method: POST

## ✅ Done!

Your app is live! Test by opening LIFF app in LINE.

## 📋 Full Guide

For detailed instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)

