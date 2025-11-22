# Deployment Guide - Making LuckyBooster Live

Complete step-by-step guide to deploy LuckyBooster to production.

## 📋 Pre-Deployment Checklist

- [ ] Frontend code tested locally
- [ ] Backend API tested locally
- [ ] LINE Developer account ready
- [ ] Firebase account (FREE tier available)
- [ ] Domain name (optional, for custom domain)
- [ ] SSL certificate (usually provided by hosting)

## 🗄️ Step 1: Set Up Firebase (Production Database)

### 1.1 Create Firebase Account

1. Go to <https://console.firebase.google.com/>
2. Sign up with Google account (FREE)
3. Click **"Add project"** or **"Create a project"**

### 1.2 Create Firebase Project

1. Enter project name: **"LuckyBooster"** (or your choice)
2. Click **"Continue"**
3. **Disable** Google Analytics (optional, can enable later)
4. Click **"Create project"**
5. Wait for project creation (~30 seconds)
6. Click **"Continue"**

### 1.3 Enable Firestore Database

1. In Firebase Console, go to **"Build"** → **"Firestore Database"**
2. Click **"Create database"**
3. Choose **"Start in test mode"** (for MVP)
   - Or **"Start in production mode"** and set up security rules
4. Select **Cloud Firestore location** (choose closest to your users)
5. Click **"Enable"**
6. Wait for database creation (~1 minute)

### 1.4 Create Service Account (For Backend)

1. Go to **"Project Settings"** (gear icon) → **"Service accounts"** tab
2. Click **"Generate new private key"**
3. Click **"Generate key"** in the popup
4. A JSON file will download - **SAVE THIS FILE SECURELY**
5. This file contains your Firebase credentials

### 1.5 Get Firebase Credentials

You have two options:

**Option A: Use Service Account JSON (Recommended)**

- Use the downloaded JSON file
- Set as environment variable: `FIREBASE_SERVICE_ACCOUNT` (paste entire JSON as string)

**Option B: Use Individual Credentials**

- From the JSON file, extract:
  - `project_id` → `FIREBASE_PROJECT_ID`
  - `private_key` → `FIREBASE_PRIVATE_KEY`
  - `client_email` → `FIREBASE_CLIENT_EMAIL`

## 🚀 Step 2: Deploy Backend (Choose One Option)

### Option A: Deploy to Railway (Recommended - Easy)

#### 2.1 Setup Railway

1. Go to <https://railway.app/>
2. Sign up with GitHub
3. Click **"New Project"**
4. Select **"Deploy from GitHub repo"**
5. Connect your repository
6. Select the repository

#### 2.2 Configure Backend

1. Railway will auto-detect Node.js
2. Set **Root Directory** to `backend`
3. Set **Start Command**: `npm start`
4. Go to **"Variables"** tab
5. Add environment variables:

   ```
   PORT=5000
   FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"your-project-id",...}
   # OR use individual credentials:
   # FIREBASE_PROJECT_ID=your-project-id
   # FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   # FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
   LINE_CHANNEL_ACCESS_TOKEN=your_channel_access_token
   LINE_CHANNEL_SECRET=your_channel_secret
   LIFF_ID=your_liff_id
   NODE_ENV=production
   ```

6. Click **"Deploy"**
7. Wait for deployment (2-3 minutes)
8. Copy the generated URL (e.g., `https://your-app.railway.app`)

#### 2.3 Setup Custom Domain (Optional)

1. Go to **"Settings"** → **"Networking"**
2. Click **"Generate Domain"** or add custom domain
3. Update DNS records if using custom domain

---

### Option B: Deploy to Heroku

#### 2.1 Setup Heroku

1. Install Heroku CLI: <https://devcenter.heroku.com/articles/heroku-cli>
2. Login: `heroku login`
3. Create app: `heroku create luckybooster-api`
4. Add Node.js buildpack: `heroku buildpacks:set heroku/nodejs`

#### 2.2 Configure Backend

1. Create `Procfile` in `backend/` directory:

   ```
   web: node server.js
   ```

2. Set environment variables:

   ```bash
   heroku config:set FIREBASE_SERVICE_ACCOUNT='{"type":"service_account",...}'
   # OR
   heroku config:set FIREBASE_PROJECT_ID="your-project-id"
   heroku config:set FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   heroku config:set FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com"
   heroku config:set LINE_CHANNEL_ACCESS_TOKEN="your_token"
   heroku config:set LINE_CHANNEL_SECRET="your_secret"
   heroku config:set LIFF_ID="your_liff_id"
   heroku config:set NODE_ENV="production"
   ```

3. Deploy:

   ```bash
   cd backend
   git init
   git add .
   git commit -m "Initial commit"
   heroku git:remote -a luckybooster-api
   git push heroku main
   ```

#### 2.3 Setup Cron Job

1. Install Heroku Scheduler addon:

   ```bash
   heroku addons:create scheduler:standard
   ```

2. Go to Heroku Dashboard → Scheduler
3. Add job:
   - Command: `curl -X POST https://your-app.herokuapp.com/api/cron/check-results`
   - Frequency: `0 21 1,16 * *` (9 PM on 1st and 16th)

---

### Option C: Deploy to AWS (EC2/Elastic Beanstalk)

#### 2.1 Setup AWS EC2

1. Go to AWS Console → EC2
2. Launch instance (t2.micro for free tier)
3. Choose Ubuntu Server
4. Configure security group (open port 5000)
5. Connect via SSH

#### 2.2 Setup on Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (process manager)
sudo npm install -g pm2

# Clone repository
git clone your-repo-url
cd lotter_project/backend

# Install dependencies
npm install

# Create .env file
nano .env
# Add all environment variables

# Start with PM2
pm2 start server.js --name luckybooster-api
pm2 save
pm2 startup
```

#### 2.3 Setup Nginx (Reverse Proxy)

```bash
sudo apt install nginx
sudo nano /etc/nginx/sites-available/luckybooster
```

Add configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/luckybooster /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 🎨 Step 3: Deploy Frontend

### Option A: Deploy to Vercel (Recommended)

#### 3.1 Setup Vercel

1. Go to <https://vercel.com/>
2. Sign up with GitHub
3. Click **"Add New Project"**
4. Import your repository
5. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

#### 3.2 Environment Variables

1. Go to **"Settings"** → **"Environment Variables"**
2. Add:

   ```
   VITE_LIFF_ID=your_liff_id
   VITE_API_URL=https://your-backend-url.railway.app/api
   ```

3. Redeploy after adding variables

#### 3.3 Custom Domain (Optional)

1. Go to **"Settings"** → **"Domains"**
2. Add your domain
3. Update DNS records as instructed

---

### Option B: Deploy to Netlify

#### 3.1 Setup Netlify

1. Go to <https://www.netlify.com/>
2. Sign up with GitHub
3. Click **"Add new site"** → **"Import an existing project"**
4. Connect repository
5. Configure:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`

#### 3.2 Environment Variables

1. Go to **"Site settings"** → **"Environment variables"**
2. Add:

   ```
   VITE_LIFF_ID=your_liff_id
   VITE_API_URL=https://your-backend-url/api
   ```

3. Trigger redeploy

---

## 📱 Step 4: Update LINE Configuration

### 4.1 Update LIFF App Endpoint

1. Go to LINE Developers Console
2. Select your Channel
3. Go to **"LIFF"** tab
4. Click on your LIFF app
5. Update **"Endpoint URL"** to your frontend URL:
   - Vercel: `https://your-app.vercel.app`
   - Netlify: `https://your-app.netlify.app`
   - Custom domain: `https://your-domain.com`
6. Click **"Update"**

### 4.2 Update Webhook URL (If Using)

1. Go to **"Messaging API"** tab
2. Scroll to **"Webhook settings"**
3. Set **Webhook URL**: `https://your-backend-url/api/webhook`
4. Enable **"Use webhook"**
5. Verify webhook (if required)

### 4.3 Test LIFF App

1. In LINE Developers Console → LIFF tab
2. Click **"Open LIFF app"** button
3. Should open your deployed frontend
4. Test QR scanning and ticket saving

## 🔧 Step 5: Configure Environment Variables

### Backend Production Variables

```
PORT=5000 (or let hosting set it)
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"...",...} (entire JSON as string)
# OR use individual credentials:
# FIREBASE_PROJECT_ID=your-project-id
# FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
# FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
LINE_CHANNEL_ACCESS_TOKEN=your_production_token
LINE_CHANNEL_SECRET=your_channel_secret
LIFF_ID=your_liff_id
NODE_ENV=production
```

### Frontend Production Variables

```
VITE_LIFF_ID=your_liff_id
VITE_API_URL=https://your-backend-url/api
```

## ⏰ Step 6: Setup Cron Job for Production

### Option A: Railway (Built-in Cron)

Railway doesn't have built-in cron, use external service:

1. Use **Cron-job.org** (free):
   - URL: `https://your-backend-url/api/cron/check-results`
   - Schedule: `0 21 1,16 * *` (9 PM on 1st and 16th)
   - Method: POST

### Option B: Heroku Scheduler

Already configured in Step 2.3

### Option C: AWS EventBridge

1. Go to AWS EventBridge
2. Create rule:
   - Schedule: `cron(0 21 1,16 * ? *)`
   - Target: Lambda function or HTTP endpoint

### Option D: Keep Server Running (PM2)

If using EC2, cron job runs automatically via node-cron

## 🧪 Step 7: Testing Production

### 7.1 Test Backend API

```bash
# Health check
curl https://your-backend-url/api/health

# Should return: {"status":"ok","timestamp":"..."}
```

### 7.2 Test Frontend

1. Open frontend URL in browser
2. Should see loading screen
3. In LINE app, open LIFF app
4. Test QR scanning
5. Test ticket saving

### 7.3 Test Database

1. Scan a test ticket
2. Check Firebase Console → Firestore Database → Collections
3. Verify ticket was saved in `tickets` collection

### 7.4 Test Manual Result Check

```bash
curl -X POST https://your-backend-url/api/cron/check-results
```

## 🔒 Step 8: Security Checklist

- [ ] MongoDB Atlas network access configured
- [ ] Environment variables not exposed in code
- [ ] HTTPS enabled (automatic on Vercel/Netlify)
- [ ] CORS configured correctly
- [ ] Rate limiting (consider adding)
- [ ] Input validation on all endpoints
- [ ] Error messages don't expose sensitive info

## 📊 Step 9: Monitoring & Logs

### Railway

- View logs in Railway dashboard
- Set up alerts for errors

### Heroku

```bash
heroku logs --tail
```

### Vercel/Netlify

- View logs in dashboard
- Set up error tracking (Sentry recommended)

### Firebase

- View usage in Firebase Console → Usage and billing
- Set up billing alerts (if needed)
- Monitor Firestore reads/writes

## 🚨 Troubleshooting

### Backend Not Starting

- Check environment variables
- Check MongoDB connection
- Check logs for errors

### Frontend Not Loading

- Check LIFF ID is correct
- Check API URL is correct
- Check browser console for errors

### QR Scanner Not Working

- Must be opened in LINE app (not browser)
- Check LIFF endpoint URL matches frontend URL
- Verify LIFF app is published

### Cron Job Not Running

- Check cron service is configured
- Verify endpoint is accessible
- Check server logs

### Database Connection Issues

- Verify Firebase service account credentials are correct
- Check JSON format if using FIREBASE_SERVICE_ACCOUNT
- Verify private key includes \n characters properly
- Check Firebase project ID is correct

## 📝 Post-Deployment Checklist

- [ ] Backend deployed and accessible
- [ ] Frontend deployed and accessible
- [ ] Firebase Firestore connected
- [ ] LINE LIFF app updated with new URL
- [ ] Environment variables set correctly
- [ ] Cron job configured
- [ ] Test ticket scan works
- [ ] Test ticket saving works
- [ ] Test reward assignment works
- [ ] Test LINE notification works
- [ ] Monitoring/logging set up
- [ ] Domain configured (if using custom domain)
- [ ] SSL certificate active

## 🎉 You're Live

Your LuckyBooster app is now live! Users can:

1. Open the app via LINE
2. Scan lottery tickets
3. View their tickets
4. Receive rewards automatically
5. View rewards in the app

## 📞 Support

If you encounter issues:

1. Check logs in your hosting platform
2. Verify all environment variables
3. Test endpoints individually
4. Check LINE Developers Console for errors

---

**Next Steps:**

- Monitor usage and errors
- Add analytics (Google Analytics, Mixpanel)
- Set up error tracking (Sentry)
- Consider adding admin dashboard
- Scale as needed
