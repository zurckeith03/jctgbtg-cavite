import { NextRequest, NextResponse } from 'next/server'
import { query, initDB } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await initDB()
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q') || ''

    const rows = q
      ? await query(
          `SELECT * FROM branch_lineups
           WHERE theme ILIKE $1 OR imus_speaker ILIKE $1 OR silang_speaker ILIKE $1 OR mendez_speaker ILIKE $1
           ORDER BY lineup_date DESC`,
          [`%${q}%`]
        )
      : await query(`SELECT * FROM branch_lineups ORDER BY lineup_date DESC`)

    return NextResponse.json(rows)
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await initDB()
    const body = await request.json()

    const {
      lineup_date, theme,
      imus_worship_leader, imus_praise_worship, imus_speaker, imus_mc, imus_tech, imus_usher,
      silang_worship_leader, silang_praise_worship, silang_speaker, silang_mc, silang_tech, silang_usher,
      mendez_worship_leader, mendez_praise_worship, mendez_speaker, mendez_mc, mendez_tech, mendez_usher
    } = body

    if (!lineup_date) {
      return NextResponse.json({ error: 'Lineup date is required.' }, { status: 400 })
    }

    const rows = await query(
      `INSERT INTO branch_lineups (
        lineup_date, theme,
        imus_worship_leader, imus_praise_worship, imus_speaker, imus_mc, imus_tech, imus_usher,
        silang_worship_leader, silang_praise_worship, silang_speaker, silang_mc, silang_tech, silang_usher,
        mendez_worship_leader, mendez_praise_worship, mendez_speaker, mendez_mc, mendez_tech, mendez_usher
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20) RETURNING *`,
      [
        lineup_date, theme || null,
        imus_worship_leader || null, imus_praise_worship || null, imus_speaker || null, imus_mc || null, imus_tech || null, imus_usher || null,
        silang_worship_leader || null, silang_praise_worship || null, silang_speaker || null, silang_mc || null, silang_tech || null, silang_usher || null,
        mendez_worship_leader || null, mendez_praise_worship || null, mendez_speaker || null, mendez_mc || null, mendez_tech || null, mendez_usher || null
      ]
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

    await query(`DELETE FROM branch_lineups WHERE id = $1`, [id])
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
