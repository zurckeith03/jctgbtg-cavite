# JCTGBTG Cavite - Church Resource Management

A full-stack Next.js app for managing Sunday Service records, Branch Lineups (Imus, Silang, Mendez), GBS sessions, and PowerPoint uploads.

**Stack:** Next.js 14 · Neon PostgreSQL · Vercel Blob · TypeScript

---

## Features

- Sunday Service: date, sermon title, speaker, branch, YouTube link, PowerPoint upload
- Branch Lineup: full roles for Imus, Silang, and Mendez per Sunday
- GBS Sessions: date, topic, facilitator, meeting link, notes, PowerPoint upload
- Uploaded Files: central view of all uploaded PPT files with download links
- Search across all records
- Fully persistent database via Neon PostgreSQL
- Files stored in Vercel Blob (permanent download links)

---

## Deployment Guide (Step by Step)

### Step 1 - Push code to GitHub

1. Create a new GitHub repository (e.g. `jctgbtg-cavite`).
2. In your project folder, run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/jctgbtg-cavite.git
git push -u origin main
```

---

### Step 2 - Create a Neon Database

1. Go to https://neon.tech and sign up for a free account.
2. Click **New Project**, give it a name (e.g. `jctgbtg`), and select a region.
3. Once created, go to **Dashboard > Connection Details**.
4. Copy the **Connection string** — it looks like:
   ```
   postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
5. Keep this for Step 4.

> Note: Tables are auto-created on first API call. No manual SQL setup needed.

---

postgresql://neondb_owner:npg_hmN0SjGDFH5u@ep-rough-bar-a1cibzuf-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require


### Step 3 - Deploy to Vercel

1. Go to https://vercel.com and sign in with GitHub.
2. Click **Add New > Project**.
3. Import your `jctgbtg-cavite` GitHub repository.
4. Leave all build settings as default (Next.js is auto-detected).
5. Do NOT deploy yet — continue to Step 4 first.

---

### Step 4 - Add Environment Variables in Vercel

In your Vercel project, go to **Settings > Environment Variables** and add:

| Name | Value |
|---|---|
| `DATABASE_URL` | Your Neon connection string from Step 2 |

Click **Save**.

---

### Step 5 - Add Vercel Blob Storage

1. In your Vercel project dashboard, go to **Storage**.
2. Click **Create Database > Blob**.
3. Name it (e.g. `jctgbtg-files`) and click **Create**.
4. Vercel automatically adds `BLOB_READ_WRITE_TOKEN` to your environment variables.

---

### Step 6 - Deploy

1. Go back to your Vercel project and click **Deploy** (or push a new commit to trigger auto-deploy).
2. Once deployed, visit your app URL (e.g. `https://jctgbtg-cavite.vercel.app`).
3. The database tables are created automatically on first use.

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
│   │   ├── sunday-service/route.ts   # CRUD for Sunday Services
│   │   ├── lineup/route.ts           # CRUD for Branch Lineups
│   │   ├── gbs/route.ts              # CRUD for GBS Sessions
│   │   └── files/route.ts            # Lists all uploaded files
│   ├── globals.css                   # Global styles
│   ├── layout.tsx                    # Root layout + fonts
│   ├── page.tsx                      # Main UI (all tabs)
│   └── page.module.css               # CSS Modules styles
├── lib/
│   └── db.ts                         # Neon DB connection + schema init
├── .env.example                      # Environment variable template
├── next.config.js
├── package.json
└── README.md
```

---

## Database Schema

All tables are created automatically. No manual migration needed.

**sunday_services** - id, service_date, sermon_title, speaker, branch, youtube_link, ppt_filename, ppt_url, created_at

**branch_lineups** - id, lineup_date, theme, imus_*, silang_*, mendez_* (worship_leader, praise_worship, speaker, mc, tech, usher for each), created_at

**gbs_sessions** - id, session_date, topic, facilitator, branch, gbs_link, notes, ppt_filename, ppt_url, created_at
