import { Pool } from 'pg'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set')
}

const globalForPg = globalThis as unknown as { pool: Pool }

export const pool = globalForPg.pool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 10,
})

if (process.env.NODE_ENV !== 'production') globalForPg.pool = pool

export async function query(text: string, params?: unknown[]) {
  const client = await pool.connect()
  try {
    const res = await client.query(text, params)
    return res.rows
  } finally {
    client.release()
  }
}

export async function initDB() {
  await query(`
    CREATE TABLE IF NOT EXISTS sunday_services (
      id SERIAL PRIMARY KEY,
      service_date DATE NOT NULL,
      sermon_title TEXT NOT NULL,
      speaker TEXT,
      branch TEXT DEFAULT 'All Branches',
      youtube_link TEXT NOT NULL,
      ppt_filename TEXT,
      ppt_url TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS branch_lineups (
      id SERIAL PRIMARY KEY,
      lineup_date DATE NOT NULL,
      theme TEXT,
      imus_worship_leader TEXT,
      imus_praise_worship TEXT,
      imus_speaker TEXT,
      imus_mc TEXT,
      imus_tech TEXT,
      imus_usher TEXT,
      silang_worship_leader TEXT,
      silang_praise_worship TEXT,
      silang_speaker TEXT,
      silang_mc TEXT,
      silang_tech TEXT,
      silang_usher TEXT,
      mendez_worship_leader TEXT,
      mendez_praise_worship TEXT,
      mendez_speaker TEXT,
      mendez_mc TEXT,
      mendez_tech TEXT,
      mendez_usher TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS gbs_sessions (
      id SERIAL PRIMARY KEY,
      session_date DATE NOT NULL,
      topic TEXT NOT NULL,
      facilitator TEXT,
      branch TEXT DEFAULT 'All Branches',
      gbs_link TEXT NOT NULL,
      notes TEXT,
      ppt_filename TEXT,
      ppt_url TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)
}
