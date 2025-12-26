# Deployment Guide

This guide will walk you through deploying the Appointment Booking System with:
- **Frontend**: Vercel
- **Backend**: Render
- **Database**: MongoDB Atlas (Free Tier)

---

## 📋 Prerequisites

1. GitHub account (code must be pushed to GitHub)
2. Vercel account (sign up at https://vercel.com)
3. Render account (sign up at https://render.com)
4. MongoDB Atlas account (sign up at https://www.mongodb.com/cloud/atlas)

---

## Part 1: Setup MongoDB Atlas (Database)

### Step 1: Create MongoDB Cluster

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up for a free account
3. Create a new cluster:
   - Choose **FREE** tier (M0)
   - Select your preferred **Cloud Provider** and **Region**
   - Click **Create Cluster** (takes 3-5 minutes)

### Step 2: Configure Database Access

1. In the left sidebar, click **Database Access**
2. Click **Add New Database User**
   - Authentication Method: **Password**
   - Username: `appointmentUser` (or your choice)
   - Password: Generate a secure password (save it!)
   - Database User Privileges: **Read and write to any database**
3. Click **Add User**

### Step 3: Configure Network Access

1. In the left sidebar, click **Network Access**
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (0.0.0.0/0)
   - This is required for Render to connect
4. Click **Confirm**

### Step 4: Get Connection String

1. Go to **Database** → Click **Connect** on your cluster
2. Choose **Connect your application**
3. Driver: **Node.js**, Version: **4.1 or later**
4. Copy the connection string (looks like):
   ```
   mongodb+srv://appointmentUser:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your actual password
6. Add your database name before the `?`:
   ```
   mongodb+srv://appointmentUser:yourpassword@cluster0.xxxxx.mongodb.net/appointment_booking?retryWrites=true&w=majority
   ```
7. **Save this connection string** - you'll need it for Render!

---

## Part 2: Deploy Backend to Render

### Step 1: Push Code to GitHub

If not already done:
```bash
git add .
git commit -m "Prepare for deployment"
git push origin main
```

### Step 2: Create Web Service on Render

1. Go to https://dashboard.render.com
2. Click **New +** → **Web Service**
3. Connect your GitHub repository
4. Configure the service:
   - **Name**: `appointment-booking-backend` (or your choice)
   - **Region**: Choose closest to your users
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: **Free**

### Step 3: Add Environment Variables

Click **Advanced** → **Add Environment Variable**

Add these variables:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Your MongoDB connection string from Part 1 |
| `FRONTEND_URL` | Leave empty for now (will add after Vercel deployment) |

### Step 4: Deploy

1. Click **Create Web Service**
2. Wait for deployment (5-10 minutes first time)
3. Once deployed, copy your backend URL:
   ```
   https://appointment-booking-backend-xxxx.onrender.com
   ```
4. **Save this URL** - you'll need it for Vercel!

### Important Notes:
- Free tier sleeps after 15 minutes of inactivity
- First request after sleep takes ~30 seconds to wake up
- Backend URL will be: `https://your-service-name.onrender.com`

---

## Part 3: Deploy Frontend to Vercel

### Step 1: Create .env File for Production

Before deploying, you need to set the backend URL:

1. Go to your project: `cd frontend`
2. Create a `.env` file (for local testing):
   ```bash
   REACT_APP_API_URL=https://appointment-booking-backend-xxxx.onrender.com/api
   ```
   Replace with your actual Render URL from Part 2

### Step 2: Deploy to Vercel

1. Go to https://vercel.com/dashboard
2. Click **Add New** → **Project**
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset**: Create React App
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `build` (auto-detected)

### Step 3: Add Environment Variables in Vercel

1. In the **Environment Variables** section, add:
   
   | Name | Value |
   |------|-------|
   | `REACT_APP_API_URL` | `https://your-backend.onrender.com/api` |
   
   Replace with your actual Render backend URL

2. Apply to: **Production**, **Preview**, and **Development**

### Step 4: Deploy

1. Click **Deploy**
2. Wait for deployment (2-5 minutes)
3. Once deployed, you'll get a URL:
   ```
   https://your-app.vercel.app
   ```
4. **Copy this URL** - you need to update Render!

---

## Part 4: Update Backend CORS Settings

### Important: Configure Frontend URL in Render

1. Go back to Render dashboard: https://dashboard.render.com
2. Open your backend web service
3. Go to **Environment** tab
4. Update/Add the `FRONTEND_URL` variable:
   - **Key**: `FRONTEND_URL`
   - **Value**: `https://your-app.vercel.app` (your Vercel URL)
5. Click **Save Changes**
6. Render will automatically redeploy (takes 2-3 minutes)

---

## Part 5: Test Your Deployment

### Step 1: Open Your App
Visit your Vercel URL: `https://your-app.vercel.app`

### Step 2: Test Login
- Default credentials should work (check your Login.js)

### Step 3: Test Functionality
1. ✅ Login to the system
2. ✅ Book a new appointment
3. ✅ View all appointments
4. ✅ Update appointment status
5. ✅ Delete an appointment

### Troubleshooting Common Issues

#### Backend not responding (504 error)
- **Cause**: Render free tier sleeps after inactivity
- **Solution**: Wait 30 seconds for it to wake up, refresh page

#### CORS Error in Browser Console
- **Cause**: `FRONTEND_URL` not set correctly in Render
- **Solution**: 
  1. Go to Render → Environment variables
  2. Check `FRONTEND_URL` matches your Vercel URL exactly
  3. No trailing slash in the URL

#### Database Connection Error
- **Cause**: MongoDB connection string incorrect
- **Solution**:
  1. Check `MONGODB_URI` in Render environment variables
  2. Ensure password doesn't have special characters that need encoding
  3. Verify IP whitelist includes 0.0.0.0/0 in MongoDB Atlas

#### Frontend shows "Failed to fetch"
- **Cause**: Backend URL incorrect in Vercel
- **Solution**:
  1. Go to Vercel → Project Settings → Environment Variables
  2. Check `REACT_APP_API_URL` is correct
  3. Redeploy from Vercel dashboard (Deployments → click ⋯ → Redeploy)

---

## 📝 Environment Variables Summary

### Backend (Render)
```
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/appointment_booking
FRONTEND_URL=https://your-app.vercel.app
```

### Frontend (Vercel)
```
REACT_APP_API_URL=https://your-backend.onrender.com/api
```

---

## 🔄 Making Updates After Deployment

### Update Backend Code
1. Make changes to your code
2. Push to GitHub: `git push origin main`
3. Render auto-deploys (if enabled) or manually redeploy from dashboard

### Update Frontend Code
1. Make changes to your code
2. Push to GitHub: `git push origin main`
3. Vercel auto-deploys automatically

### Update Environment Variables
- **Render**: Dashboard → Environment → Add/Edit → Save Changes (auto-redeploys)
- **Vercel**: Settings → Environment Variables → Edit → Redeploy from Deployments tab

---

## 💰 Cost Information

All services used are **FREE**:
- ✅ **Vercel**: Free hobby plan (100GB bandwidth/month)
- ✅ **Render**: Free tier (750 hours/month)
- ✅ **MongoDB Atlas**: Free M0 cluster (512MB storage)

**Note**: Render free tier sleeps after 15 minutes of inactivity. First request wakes it up (~30 seconds).

---

## 🎉 Deployment Complete!

Your appointment booking system is now live:
- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://your-backend.onrender.com`
- **Database**: MongoDB Atlas (Cloud)

### Share Your App
You can now share your Vercel URL with anyone!

---

## 📞 Support

If you encounter issues:
1. Check Render logs: Dashboard → Service → Logs
2. Check Vercel logs: Dashboard → Project → Deployments → Click deployment → View Function Logs
3. Check browser console for frontend errors (F12)
4. Check MongoDB Atlas monitoring for database issues

---

## 🔒 Security Best Practices (Production)

1. **Never commit `.env` files** to GitHub
2. Change default login credentials in production
3. Implement proper authentication (JWT tokens)
4. Add rate limiting to prevent abuse
5. Enable HTTPS only (both platforms do this by default)
6. Regularly update dependencies: `npm audit fix`
7. In MongoDB Atlas, restrict IP addresses after testing
8. Use strong passwords for MongoDB users

---

## ✅ Deployment Checklist

- [ ] MongoDB Atlas cluster created
- [ ] MongoDB user and connection string saved
- [ ] Network access configured (0.0.0.0/0)
- [ ] Backend deployed to Render
- [ ] Backend environment variables set (`MONGODB_URI`, `FRONTEND_URL`)
- [ ] Backend URL copied
- [ ] Frontend environment variable set (`REACT_APP_API_URL`)
- [ ] Frontend deployed to Vercel
- [ ] Frontend URL copied and added to Render's `FRONTEND_URL`
- [ ] Tested login functionality
- [ ] Tested create/read/update/delete operations
- [ ] No CORS errors in browser console
- [ ] Both services connected and working

---

**Happy Deploying! 🚀**
