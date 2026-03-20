import { NextRequest, NextResponse } from 'next/server'
import { sql, initDB } from '@/lib/db'
import { put } from '@vercel/blob'

export async function GET(request: NextRequest) {
  try {
    await initDB()
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q') || ''

    const rows = q
      ? await sql`
          SELECT * FROM sunday_services
          WHERE sermon_title ILIKE ${'%' + q + '%'}
             OR speaker ILIKE ${'%' + q + '%'}
             OR branch ILIKE ${'%' + q + '%'}
          ORDER BY service_date DESC
        `
      : await sql`SELECT * FROM sunday_services ORDER BY service_date DESC`

    return NextResponse.json(rows)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initDB()
    const formData = await request.formData()

    const service_date = formData.get('service_date') as string
    const sermon_title = formData.get('sermon_title') as string
    const speaker = formData.get('speaker') as string
    const branch = formData.get('branch') as string
    const youtube_link = formData.get('youtube_link') as string
    const file = formData.get('file') as File | null

    if (!service_date || !sermon_title || !youtube_link) {
      return NextResponse.json({ error: 'Date, title, and YouTube link are required.' }, { status: 400 })
    }

    let ppt_filename: string | null = null
    let ppt_url: string | null = null

    if (file && file.size > 0) {
      const blob = await put(`sunday-service/${Date.now()}-${file.name}`, file, {
        access: 'public',
      })
      ppt_filename = file.name
      ppt_url = blob.url
    }

    const result = await sql`
      INSERT INTO sunday_services (service_date, sermon_title, speaker, branch, youtube_link, ppt_filename, ppt_url)
      VALUES (${service_date}, ${sermon_title}, ${speaker || null}, ${branch || 'All Branches'}, ${youtube_link}, ${ppt_filename}, ${ppt_url})
      RETURNING *
    `

    return NextResponse.json(result[0])
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    await sql`DELETE FROM sunday_services WHERE id = ${id}`
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
