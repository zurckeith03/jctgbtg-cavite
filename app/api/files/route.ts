import { NextResponse } from 'next/server'
import { sql, initDB } from '@/lib/db'

export async function GET() {
  try {
    await initDB()

    const ssFiles = await sql`
      SELECT id, service_date AS date, sermon_title AS title, ppt_filename AS filename, ppt_url AS url, 'Sunday Service' AS type
      FROM sunday_services
      WHERE ppt_filename IS NOT NULL
      ORDER BY service_date DESC
    `

    const gbsFiles = await sql`
      SELECT id, session_date AS date, topic AS title, ppt_filename AS filename, ppt_url AS url, 'GBS' AS type
      FROM gbs_sessions
      WHERE ppt_filename IS NOT NULL
      ORDER BY session_date DESC
    `

    const all = [...ssFiles, ...gbsFiles].sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    )

    return NextResponse.json(all)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
