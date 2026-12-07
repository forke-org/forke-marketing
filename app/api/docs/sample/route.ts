/** Copyright (c) 2026 Forke Inc. (https://www.forke.space/) */

import { NextRequest, NextResponse } from 'next/server'

/** A language guide's code examples, so an Ask AI answer can switch language without asking again. */
export async function GET(request: NextRequest) {
  const token = process.env.DOCS_SEARCH_TOKEN
  const lang = request.nextUrl.searchParams.get('lang') || ''
  if (!token || !/^[a-z]{2,10}$/.test(lang)) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  try {
    const upstream = await fetch(new URL(`/api/v1/docs/sample?lang=${lang}`, process.env.DOCS_SEARCH_BACKEND_URL || 'http://127.0.0.1:8080'), {
      headers: { Authorization: 'Bearer ' + token },
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
    if (!upstream.ok) return NextResponse.json({ error: 'unavailable' }, { status: upstream.status === 404 ? 404 : 503 })
    return NextResponse.json(await upstream.json(), { headers: { 'Cache-Control': 'public, max-age=600' } })
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }
}
