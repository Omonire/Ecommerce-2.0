# ShopNest — Vercel Deployment Guide

## Architecture

```
Frontend (React + Vite)  →  Vercel Static Build  →  dist/
Backend (Flask API)      →  Vercel Serverless     →  api/index.py
Database                 →  Supabase PostgreSQL
Auth                     →  Supabase Auth
Storage                  →  Supabase Storage
Cache                    →  Upstash Redis (optional)
Payments                 →  Paystack
```

---

## Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "initial commit — shopnest saas platform"
git remote add origin https://github.com/Omonire/Ecommerce-2.0.git
git branch -M main
git push -u origin main
```

---

## Step 2: Import to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New..." → "Project"**
3. Find and select **Omonire/Ecommerce-2.0**
4. Vercel will auto-detect the framework settings from `vercel.json`
5. Click **"Deploy"** — it will fail the first time (missing env vars). That's normal.

---

## Step 3: Set Environment Variables

Go to **Project Settings → Environment Variables** and add:

| Variable | Value | Where to get it |
|---|---|---|
| `DATABASE_URL` | `postgresql://postgres...` | Supabase → Settings → Database → Connection string (URI) |
| `SUPABASE_URL` | `https://xxxxx.supabase.co` | Supabase → Settings → API → Project URL |
| `SUPABASE_KEY` | `eyJhbGc...` | Supabase → Settings → API → `anon` `public` key |
| `SECRET_KEY` | Random 64-char hex string | Run `python -c "import secrets; print(secrets.token_hex(32))"` |
| `PAYSTACK_SECRET_KEY` | `sk_live_xxx` | Paystack Dashboard → Settings → API Keys |
| `PAYSTACK_PUBLIC_KEY` | `pk_live_xxx` | Paystack Dashboard → Settings → API Keys |
| `FRONTEND_URL` | `https://your-project.vercel.app` | Your Vercel deployment URL |
| `VITE_API_URL` | `/api` | Leave as `/api` (relative) — or set to full URL if separate domain |

### Getting Each Credential

#### DATABASE_URL (Supabase)
1. Go to [supabase.com](https://supabase.com) → Your project
2. Click **Settings** (gear icon) → **Database**
3. Under **Connection string**, switch to **URI** tab
4. Copy the full connection string
5. Replace `[YOUR-PASSWORD]` with your database password
6. **Important:** If the URL starts with `postgres://`, change it to `postgresql://`

#### SUPABASE_URL and SUPABASE_KEY
1. Go to [supabase.com](https://supabase.com) → Your project
2. Click **Settings** → **API**
3. **Project URL** = `SUPABASE_URL`
4. **Project API keys → anon/public** = `SUPABASE_KEY`

#### SECRET_KEY
Run this in any terminal:
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```
Or on PowerShell:
```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

#### PAYSTACK_SECRET_KEY and PAYSTACK_PUBLIC_KEY
1. Go to [paystack.com](https://paystack.com) → Sign in
2. Click **Settings** → **API Keys & Webhooks**
3. Copy the **Secret Key** and **Public Key**
4. Use **test keys** first (`sk_test_xxx` / `pk_test_xxx`) for development
5. Switch to **live keys** (`sk_live_xxx` / `pk_live_xxx`) for production

#### FRONTEND_URL
- After your first Vercel deploy, copy the deployment URL
- Example: `https://ecommerce-2-0-xxx.vercel.app`
- Set this in Vercel env vars and also in Paystack webhook settings

---

## Step 4: Set Up Supabase Database

1. Go to Supabase → **SQL Editor**
2. Paste the contents of `migrations.sql` and run it
3. Then paste `seed.sql` and run it to add sample products

---

## Step 5: Redeploy

After setting all env vars:

1. Go to Vercel → **Deployments**
2. Click the **"..."** menu on the latest deployment
3. Click **"Redeploy"**
4. Wait for it to build and deploy

---

## Step 6: Custom Domain (Optional)

1. Go to Vercel → **Settings → Domains**
2. Add your custom domain
3. Follow the DNS instructions Vercel provides

---

## Troubleshooting

### "Application error" on /api/*
- Check Vercel function logs: **Deployments → click deployment → Functions tab**
- Most common: missing `DATABASE_URL` or wrong format (`postgresql://` not `postgres://`)

### Frontend loads but API calls fail
- Check `VITE_API_URL` is set to `/api`
- Make sure `FRONTEND_URL` matches your actual Vercel URL

### Build fails
- Check that `serverless-wsgi` is in `requirements.txt` (it is)
- Check Vercel build logs for Python/Node version issues

### Paystack payments don't work
- Make sure you're using test keys first
- Set up webhook URL in Paystack dashboard: `https://your-domain.vercel.app/api/billing/webhook`

---

## File Structure (Vercel)

```
Ecommerce-2.0/
├── api/
│   └── index.py          ← Python serverless function (all Flask routes)
├── src/                   ← React frontend
├── vercel.json            ← Vercel build config
├── requirements.txt       ← Python dependencies
├── package.json           ← Node dependencies
└── vite.config.js         ← Vite config
```
