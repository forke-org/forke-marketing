/** Copyright (c) 2026 Forke Inc. (https://www.forke.space/) */

import { NextRequest, NextResponse } from 'next/server'

const MAX_BODY = 24_576
const MAX_TURNS = 8
const MAX_TURN_CHARS = 2000

type Turn = { role: 'user' | 'assistant'; content: string }

const backendURL = () => new URL('/api/v1/docs/search', process.env.DOCS_SEARCH_BACKEND_URL || 'http://127.0.0.1:8080')

export async function GET() {
  const token = process.env.DOCS_SEARCH_TOKEN
  let enabled = false
  if (token) {
    try {
      const response = await fetch(backendURL(), {
        headers: { Authorization: 'Bearer ' + token },
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(3000),
      })
      enabled = response.ok && (await response.json()).ready === true
    } catch {
      enabled = false
    }
  }
  return NextResponse.json({ enabled }, { headers: { 'Cache-Control': 'no-store' } })
}

function cleanHistory(value: unknown): Turn[] | null {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > MAX_TURNS * 2) return null
  const turns: Turn[] = []
  for (const item of value.slice(-MAX_TURNS)) {
    const role = item?.role
    const content = typeof item?.content === 'string' ? item.content.trim() : ''
    if ((role !== 'user' && role !== 'assistant') || !content) return null
    turns.push({ role, content: content.slice(0, MAX_TURN_CHARS) })
  }
  return turns
}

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
      if (bytes > MAX_BODY) {
        await reader.cancel()
        return NextResponse.json({ error: 'invalid_query' }, { status: 413 })
      }
      body += decoder.decode(value, { stream: true })
    }
    body += decoder.decode()
    const input = JSON.parse(body)
    const query = typeof input?.query === 'string' ? input.query.trim() : ''
    const history = cleanHistory(input?.history)
    const page = typeof input?.page === 'string' && /^[a-z0-9/-]{0,120}$/.test(input.page) ? input.page : ''
    // the reader's remembered choices (currency, language, product, role); the backend keeps only known values
    const raw = input?.prefs && typeof input.prefs === 'object' ? input.prefs : {}
    const prefs = Object.fromEntries(
      ['currency', 'cycle', 'language', 'product', 'role']
        .filter((k) => typeof raw[k] === 'string' && /^[a-z]{2,12}$/i.test(raw[k]))
        .map((k) => [k, raw[k]]),
    )
    // country only picks the default currency; it is not stored
    const country = (request.headers.get('cf-ipcountry') || '').toUpperCase()
    if (query.length < 2 || query.length > 600 || !history) {
      return NextResponse.json({ error: 'invalid_query' }, { status: 400 })
    }
    // The panel asks for a stream so it can show what the assistant is doing ("Reading the Node.js guide").
    const stream = (request.headers.get('accept') || '').includes('application/x-ndjson')
    const upstream = await fetch(backendURL(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
        ...(stream && { Accept: 'application/x-ndjson' }),
        ...(/^[A-Z]{2}$/.test(country) && { 'X-Forke-Country': country }),
      },
      body: JSON.stringify({ query, history, page, prefs }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(50_000)]),
    })
    if (stream && upstream.ok && upstream.body) {
      return new Response(upstream.body, {
        headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
      })
    }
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
