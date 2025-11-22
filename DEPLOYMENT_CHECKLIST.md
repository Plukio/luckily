# Deployment Checklist

Use this checklist to ensure everything is ready before going live.

## Pre-Deployment

### Code
- [ ] All features tested locally
- [ ] No console errors
- [ ] Environment variables documented
- [ ] Code committed to Git repository

### Database
- [ ] Firebase account created
- [ ] Firebase project created
- [ ] Firestore Database enabled
- [ ] Service account JSON downloaded
- [ ] Firebase credentials configured
- [ ] Test connection successful

### LINE Configuration
- [ ] LINE Channel created
- [ ] LIFF App created
- [ ] Channel Access Token copied
- [ ] Channel Secret copied
- [ ] LIFF ID copied
- [ ] Messaging API enabled

### Backend Hosting
- [ ] Hosting platform account created (Railway/Heroku/AWS)
- [ ] Repository connected
- [ ] Environment variables set:
  - [ ] `FIREBASE_SERVICE_ACCOUNT` (or individual Firebase credentials)
  - [ ] `LINE_CHANNEL_ACCESS_TOKEN`
  - [ ] `LINE_CHANNEL_SECRET`
  - [ ] `LIFF_ID`
  - [ ] `NODE_ENV=production`
- [ ] Backend deployed successfully
- [ ] Backend URL copied
- [ ] Health check endpoint working (`/api/health`)

### Frontend Hosting
- [ ] Hosting platform account created (Vercel/Netlify)
- [ ] Repository connected
- [ ] Build settings configured:
  - [ ] Root directory: `frontend`
  - [ ] Build command: `npm run build`
  - [ ] Output directory: `dist`
- [ ] Environment variables set:
  - [ ] `VITE_LIFF_ID`
  - [ ] `VITE_API_URL` (points to backend)
- [ ] Frontend deployed successfully
- [ ] Frontend URL copied

### LINE Updates
- [ ] LIFF app endpoint URL updated to frontend URL
- [ ] LIFF app tested (opens correctly)
- [ ] Webhook URL updated (if using webhooks)

### Cron Job
- [ ] Cron service configured (Cron-job.org/Heroku Scheduler/etc.)
- [ ] Endpoint URL set to backend `/api/cron/check-results`
- [ ] Schedule set: `0 21 1,16 * *` (9 PM on 1st and 16th)
- [ ] Test manual trigger successful

## Testing

### Backend API
- [ ] Health check: `GET /api/health` returns 200
- [ ] Create ticket: `POST /api/tickets` works
- [ ] Get tickets: `GET /api/tickets?user_id=XXX` works
- [ ] Get rewards: `GET /api/rewards?user_id=XXX` works
- [ ] Manual cron trigger: `POST /api/cron/check-results` works

### Frontend
- [ ] Frontend loads without errors
- [ ] LIFF initialization works
- [ ] User profile loads correctly
- [ ] Navigation works
- [ ] All pages accessible

### LINE Integration
- [ ] LIFF app opens in LINE
- [ ] User authentication works
- [ ] QR scanner opens (in LINE app)
- [ ] Ticket scanning works
- [ ] Ticket saving works
- [ ] Tickets display correctly
- [ ] Rewards display correctly

### Database
- [ ] Tickets saved to database
- [ ] Users created automatically
- [ ] Rewards can be queried
- [ ] Data persists correctly

## Post-Deployment

### Monitoring
- [ ] Logs accessible
- [ ] Error tracking set up (optional)
- [ ] Analytics set up (optional)
- [ ] Uptime monitoring (optional)

### Security
- [ ] HTTPS enabled (automatic on most platforms)
- [ ] Environment variables not exposed
- [ ] Firebase service account secured
- [ ] CORS configured correctly

### Documentation
- [ ] Production URLs documented
- [ ] Environment variables documented
- [ ] Team has access to all accounts
- [ ] Deployment process documented

## Go Live!

- [ ] All checklist items completed
- [ ] Final test in production
- [ ] Announce to users
- [ ] Monitor for first 24 hours

## Rollback Plan

If something goes wrong:
1. [ ] Identify the issue
2. [ ] Check logs
3. [ ] Revert deployment if needed
4. [ ] Fix issue
5. [ ] Redeploy

---

**Date Deployed:** _______________
**Deployed By:** _______________
**Frontend URL:** _______________
**Backend URL:** _______________
**Firebase Project:** _______________

