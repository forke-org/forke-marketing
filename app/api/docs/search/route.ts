/** Copyright (c) 2026 Forke Inc. (https://www.forke.space/) */

import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const token = process.env.DOCS_SEARCH_TOKEN
  if (!token) return NextResponse.json({ error: 'search_unavailable' }, { status: 503 })
  const origin = request.headers.get('origin')
  const allowed = process.env.NODE_ENV === 'production'
    ? origin === 'https://www.forke.space' || origin === 'https://forke.space'
    : origin === request.nextUrl.origin
  if (!allowed) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }
  try {
    const reader = request.body?.getReader()
    if (!reader) return NextResponse.json({ error: 'invalid_query' }, { status: 400 })
    const decoder = new TextDecoder()
    let body = ''
    let bytes = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > 8192) {
        await reader.cancel()
        return NextResponse.json({ error: 'invalid_query' }, { status: 413 })
      }
      body += decoder.decode(value, { stream: true })
    }
    body += decoder.decode()
    const input = JSON.parse(body)
    const query = typeof input?.query === 'string' ? input.query.trim() : ''
    if (query.length < 3 || query.length > 600) {
      return NextResponse.json({ error: 'invalid_query' }, { status: 400 })
    }
    const upstream = await fetch(new URL('/api/v1/docs/search', process.env.DOCS_SEARCH_BACKEND_URL || 'http://127.0.0.1:8080'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ query }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(14_000)]),
    })
    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : 503
      return NextResponse.json({ error: status === 429 ? 'search_busy' : 'search_unavailable' }, { status })
    }
    return NextResponse.json(await upstream.json(), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'invalid_query' }, { status: 400 })
    return NextResponse.json({ error: 'search_unavailable' }, { status: 503 })
  }
}
