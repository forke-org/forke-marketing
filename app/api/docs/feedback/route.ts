/** Copyright (c) 2026 Forke Inc. (https://www.forke.space/) */

import { NextRequest, NextResponse } from 'next/server'

/** A thumbs up or down on an Ask AI answer, passed to the docs search backend. */
export async function POST(request: NextRequest) {
  const token = process.env.DOCS_SEARCH_TOKEN
  if (!token) return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  const origin = request.headers.get('origin')
  const allowed = process.env.NODE_ENV === 'production'
    ? origin === 'https://www.forke.space' || origin === 'https://forke.space'
    : origin === request.nextUrl.origin
  if (!allowed) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  try {
    const { id, helpful } = await request.json()
    if (typeof id !== 'string' || !/^[0-9a-f]{24}$/.test(id) || typeof helpful !== 'boolean') {
      return NextResponse.json({ error: 'invalid' }, { status: 400 })
    }
    await fetch(new URL('/api/v1/docs/feedback', process.env.DOCS_SEARCH_BACKEND_URL || 'http://127.0.0.1:8080'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ id, helpful }),
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
    return new NextResponse(null, { status: 204 })
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }
}
