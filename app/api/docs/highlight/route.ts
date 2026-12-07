/** Copyright (c) 2026 Forke Inc. (https://www.forke.space/) */

import { NextRequest, NextResponse } from 'next/server'
import { highlight } from '@/lib/docs/highlight'

/** Highlights a code block from an Ask AI answer with the same theme as the docs pages. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin')
  const allowed = process.env.NODE_ENV === 'production'
    ? origin === 'https://www.forke.space' || origin === 'https://forke.space'
    : origin === request.nextUrl.origin
  if (!allowed) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  try {
    const { code, lang } = await request.json()
    if (typeof code !== 'string' || code.length > 20_000 || (lang != null && typeof lang !== 'string')) {
      return NextResponse.json({ error: 'invalid' }, { status: 400 })
    }
    const html = await highlight(code, String(lang || 'text').toLowerCase().slice(0, 20))
    return NextResponse.json({ html }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400 })
  }
}
