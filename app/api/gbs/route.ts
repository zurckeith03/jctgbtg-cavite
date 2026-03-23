import { NextRequest, NextResponse } from 'next/server'
import { query, initDB } from '@/lib/db'
import { uploadFile } from '@/lib/storage'

export async function GET(request: NextRequest) {
  try {
    await initDB()
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q') || ''

    const rows = q
      ? await query(
          `SELECT * FROM gbs_sessions
           WHERE topic ILIKE $1 OR facilitator ILIKE $1 OR branch ILIKE $1
           ORDER BY session_date DESC`,
          [`%${q}%`]
        )
      : await query(`SELECT * FROM gbs_sessions ORDER BY session_date DESC`)

    return NextResponse.json(rows)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initDB()
    const formData = await request.formData()

    const session_date = formData.get('session_date') as string
    const topic = formData.get('topic') as string
    const facilitator = formData.get('facilitator') as string
    const branch = formData.get('branch') as string
    const gbs_link = formData.get('gbs_link') as string
    const notes = formData.get('notes') as string
    const file = formData.get('file') as File | null

    if (!session_date || !topic || !gbs_link) {
      return NextResponse.json({ error: 'Date, topic, and GBS link are required.' }, { status: 400 })
    }

    let ppt_filename: string | null = null
    let ppt_url: string | null = null

    if (file && file.size > 0) {
      const uploaded = await uploadFile('gbs', file)
      ppt_filename = uploaded.filename
      ppt_url = uploaded.url
    }

    const rows = await query(
      `INSERT INTO gbs_sessions (session_date, topic, facilitator, branch, gbs_link, notes, ppt_filename, ppt_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [session_date, topic, facilitator || null, branch || 'All Branches', gbs_link, notes || null, ppt_filename, ppt_url]
    )

    return NextResponse.json(rows[0])
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    await query(`DELETE FROM gbs_sessions WHERE id = $1`, [id])
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
