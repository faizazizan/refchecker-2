# Deployment Guide

## Quick Deploy

### 1. Deploy Backend to Railway

1. Go to [Railway.app](https://railway.app) and sign in with GitHub
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select `faizazizan/refchecker` repository
4. Railway will auto-detect the backend folder
5. Set **Root Directory** to `backend`
6. Click **"Deploy"**
7. Once deployed, copy the **Railway URL** (e.g., `https://refchecker-production.up.railway.app`)

### 2. Deploy Frontend to Vercel

1. Run in terminal:
```bash
cd frontend
vercel
```

2. Follow the prompts:
   - **Set up and deploy?** → Yes
   - **Which scope?** → Your account
   - **Link to existing project?** → No
   - **Project name?** → `refchecker` (or your preferred name)
   - **Directory?** → `./` (current directory)
   - **Override settings?** → No

3. Set environment variable:
```bash
vercel env add NEXT_PUBLIC_API_URL
```
   - Enter the Railway URL from step 1 (e.g., `https://refchecker-production.up.railway.app`)
   - Select **Production**, **Preview**, and **Development**

4. Redeploy with environment variable:
```bash
vercel --prod
```

5. Your app will be live at the Vercel URL (e.g., `https://refchecker.vercel.app`)

### 3. Custom Domain (Optional)

**For Vercel:**
1. Go to your project dashboard on Vercel
2. Click **Settings** → **Domains**
3. Add your custom domain
4. Follow DNS configuration instructions

**Short domain suggestions:**
- `refcheck.vercel.app` (free Vercel subdomain)
- `cite.yourdomain.com` (if you own a domain)
- `ref.yourdomain.com`

## Environment Variables

### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=https://your-railway-url.up.railway.app
```

### Backend (Railway Dashboard)
No environment variables needed for basic deployment.

## Verify Deployment

1. **Backend Health Check**: Visit `https://your-railway-url.up.railway.app/health`
   - Should return: `{"status": "ok"}`

2. **Frontend**: Visit your Vercel URL
   - Upload a PDF to test the full flow

## Troubleshooting

### CORS Errors
- Ensure Railway backend URL is correctly set in Vercel environment variables
- Check that CORS is enabled in `backend/main.py` (already configured)

### Build Failures
- **Frontend**: Check Node.js version (should be 18+)
- **Backend**: Verify all dependencies in `requirements.txt`

### File Upload Issues
- Railway has a 100MB request limit
- For larger PDFs, consider upgrading Railway plan

## Local Development

Keep using:
```bash
# Backend
cd backend
python main.py

# Frontend
cd frontend
npm run dev
```

Frontend will use `http://localhost:8000` when `NEXT_PUBLIC_API_URL` is not set.
