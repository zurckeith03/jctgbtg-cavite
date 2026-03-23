# JCTGBTG Cavite - Church Resource Management

A full-stack Next.js app for managing Sunday Service records, Branch Lineups (Imus, Silang, Mendez), GBS sessions, and PowerPoint uploads.

**Stack:** Next.js 14 · Render PostgreSQL · Supabase Storage · TypeScript

---

## Features

- Sunday Service: date, sermon title, speaker, branch, YouTube link, PowerPoint upload
- Branch Lineup: full roles for Imus, Silang, and Mendez per Sunday
- GBS Sessions: date, topic, facilitator, meeting link, notes, PowerPoint upload
- Uploaded Files: central view of all uploaded PPT files with download links
- Search across all records
- Fully persistent database via Render PostgreSQL
- Files stored in Supabase Storage (permanent public download links)

---

## Deployment Guide (Step by Step)

### Step 1 - Push Code to GitHub

1. Create a new GitHub repository (e.g. `jctgbtg-cavite`)
2. In your project folder run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/jctgbtg-cavite.git
git push -u origin main
```

---

### Step 2 - Set Up Supabase Storage (Free File Uploads)

1. Go to https://supabase.com and sign up for free
2. Click **New Project**, give it a name (e.g. `jctgbtg`), set a database password, choose a region
3. Once created, go to **Storage > New bucket**
4. Create a bucket named exactly: `church-files`
5. Set the bucket to **Public**
6. Go to **Project Settings > API**
7. Copy:
   - **Project URL** (this is your `SUPABASE_URL`)
   - **service_role** key under Project API keys (this is your `SUPABASE_SERVICE_KEY`)
8. Keep these for Step 4

---

### Step 3 - Deploy to Render

1. Go to https://render.com and sign up with GitHub
2. Click **New > Web Service**
3. Connect your GitHub repository `jctgbtg-cavite`
4. Set the following:
   - **Name:** jctgbtg-cavite
   - **Region:** Singapore (closest to Philippines)
   - **Branch:** main
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Plan:** Free
5. Do NOT deploy yet - continue to Step 4

---

### Step 4 - Add PostgreSQL Database on Render

1. In Render dashboard, click **New > PostgreSQL**
2. Set:
   - **Name:** jctgbtg-db
   - **Region:** Singapore
   - **Plan:** Free
3. Click **Create Database**
4. Once created, copy the **Internal Database URL**

---

### Step 5 - Add Environment Variables in Render

In your Render Web Service, go to **Environment** and add:

| Key | Value |
|---|---|
| `DATABASE_URL` | Internal Database URL from Step 4 |
| `SUPABASE_URL` | Your Supabase Project URL from Step 2 |
| `SUPABASE_SERVICE_KEY` | Your Supabase service_role key from Step 2 |

---

### Step 6 - Deploy

1. Click **Deploy** in your Render Web Service
2. Wait for the build to complete (about 3-5 minutes)
3. Your app will be live at `https://jctgbtg-cavite.onrender.com`
4. Database tables are created automatically on first use

> Note: On the free Render plan, the app sleeps after 15 minutes of inactivity.
> The first load after sleep takes about 30-60 seconds to wake up. This is normal.

---

## Local Development

1. Copy `.env.example` to `.env.local` and fill in your values:
```bash
cp .env.example .env.local
```

2. Install dependencies:
```bash
npm install
```

3. Run the dev server:
```bash
npm run dev
```

4. Open http://localhost:3000

---

## Project Structure

```
jctgbtg-cavite/
├── app/
│   ├── api/
│   │   ├── sunday-service/route.ts
│   │   ├── lineup/route.ts
│   │   ├── gbs/route.ts
│   │   └── files/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx
│   └── page.module.css
├── lib/
│   ├── db.ts          # Render PostgreSQL connection
│   └── storage.ts     # Supabase file storage
├── render.yaml        # Render deployment config
├── .env.example
├── next.config.js
└── package.json
```

---

## Database Schema

All tables are created automatically on first run. No manual SQL needed.

- **sunday_services** - service_date, sermon_title, speaker, branch, youtube_link, ppt_filename, ppt_url
- **branch_lineups** - lineup_date, theme, imus/silang/mendez roles (worship_leader, praise_worship, speaker, mc, tech, usher)
- **gbs_sessions** - session_date, topic, facilitator, branch, gbs_link, notes, ppt_filename, ppt_url
