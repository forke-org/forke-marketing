/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import { getAnalyticsConsent } from '@/lib/utils/analytics-consent'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { eq, and, gt, desc, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { pageVisits, users } from '@/lib/db/schema'
import { ATTRIBUTION_COOKIE, normalizeSource } from '@/lib/utils/attribution'
import { detectInAppSocial } from '@/lib/utils/in-app-social'
import { getCountry } from '@/lib/utils/analytics'
import { detectBot } from '@/lib/utils/bot-detection'
import { isCreatorProfilePath, isPublicMarketingRoute } from '@/lib/utils/marketing-paths'

/** Validate a 2-letter ISO country code coming from edge headers or body. */
function cleanCountry(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const code = raw.trim().toUpperCase()
  return /^[A-Z]{2}$/.test(code) ? code : null
}

function clean(raw: unknown, max: number): string | null {
  if (typeof raw !== 'string') return null
  const v = raw.trim().slice(0, max)
  return v || null
}

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const consent = getAnalyticsConsent(req.cookies)
    if (consent === 'declined') {
      return NextResponse.json({ ok: true, skipped: 'consent_declined' })
    }

    const body = await req.json().catch(() => ({}))

    if (body === null || typeof body !== 'object') return NextResponse.json({ ok: false }, { status: 400 })

    const ua = req.headers.get('user-agent')
    // The middleware pings this route over 127.0.0.1, so the visitor's real host arrives in x-forke-host.
    const host = req.headers.get('x-forke-host') || req.headers.get('x-forwarded-host') || req.headers.get('host')
    const landingPath = clean(body.landingPath, 255)?.split(/[?#]/, 1)[0]
    if (!landingPath?.startsWith('/') || landingPath.startsWith('//')) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    // headers of the original page request, forwarded by the middleware (absent when the browser pings us itself)
    const signals = req.headers.has('x-forke-sec-fetch-mode')
      ? { secFetchMode: req.headers.get('x-forke-sec-fetch-mode') || '', acceptLanguage: req.headers.get('x-forke-accept-language') || '' }
      : undefined
    let botResult = detectBot(ua, landingPath, host, signals)

    // a one-word path is only a visit if it is a real profile; otherwise it is a scanner guessing (/metrics, /Dockerfile)
    if (!botResult.isBot) {
      const seg = landingPath.split('?')[0].replace(/\/+$/, '').slice(1)
      if (isCreatorProfilePath(landingPath) && seg) {
        const found = await db
          .select({ id: users.id })
          .from(users)
          .where(sql`lower(${users.username}) = ${seg.toLowerCase()}`)
          .limit(1)
          .catch(() => [{ id: 'unknown' }])
        if (found.length === 0) botResult = { isBot: true, category: 'malicious_scanner', name: 'Unknown Path' }
      }
    }

    const resolvedCountry =
      cleanCountry(req.headers.get('cf-ipcountry')) ??
      cleanCountry(req.headers.get('x-country-code')) ??
      cleanCountry(req.headers.get('x-real-ip-country')) ??
      getCountry(req.headers) ??
      'XX'

    // Record verified bot crawlers and security probes into page_visits
    if (botResult.isBot) {
      await db.insert(pageVisits).values({
        sessionId: null,
        source: botResult.name || 'crawler',
        medium: botResult.category || 'bot',
        campaign: null,
        referrer: clean(body.referrer, 255),
        landingPath,
        country: resolvedCountry,
        isBot: true,
        botCategory: botResult.category,
        botName: botResult.name,
        userAgentSnippet: clean(ua, 120),
      })
      return NextResponse.json({ ok: true, tracked: 'bot', category: botResult.category })
    }

    if (consent !== 'accepted') {
      return NextResponse.json({ ok: true, skipped: 'consent_required' })
    }

    if (req.cookies.get('forke_internal')?.value === '1') {
      return NextResponse.json({ ok: true, skipped: 'internal' })
    }

    if (!isPublicMarketingRoute(landingPath)) {
      return NextResponse.json({ ok: true, skipped: 'non_marketing_route' })
    }

    // Resolve sessionId from body, cookie, or header
    const sessionId =
      clean(req.cookies.get('forke_session')?.value, 64) ||
      clean(body.sessionId, 64) ||
      clean(req.headers.get('x-forke-session'), 64) ||
      null

    let referrer: string | null = null
    try {
      const url = new URL(clean(body.referrer, 255) || '')
      const local = /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/.test(url.hostname) || url.hostname.endsWith('.localhost')
      if (['http:', 'https:'].includes(url.protocol) && url.hostname !== 'forke.space' && !local &&
          !url.hostname.endsWith('.forke.space') && url.hostname !== req.nextUrl.hostname) {
        referrer = url.origin + url.pathname
      }
    } catch {}

    let campaign = clean(body.campaign, 64)
    let source = normalizeSource(typeof body.source === 'string' ? body.source : null)
    let explicitSource = body.explicitSource === true && source !== 'direct'
    let medium = clean(body.medium, 64)

    // The middleware strips ?utm_… from the address bar after saving it in the attribution cookie. When the
    // browser reports a landing without a source, use that cookie if it was written in the last 30 minutes.
    if (source === 'direct' && !referrer) {
      try {
        const saved = JSON.parse(decodeURIComponent(req.cookies.get(ATTRIBUTION_COOKIE)?.value || ''))
        const fresh = typeof saved?.firstSeenAt === 'string' && Date.now() - Date.parse(saved.firstSeenAt) < 30 * 60 * 1000
        if (fresh && typeof saved.source === 'string' && saved.source !== 'direct') {
          source = normalizeSource(saved.source)
          medium = medium || clean(saved.medium, 64)
          campaign = campaign || clean(saved.campaign, 64)
          explicitSource = true
          if (typeof saved.referrer === 'string') {
            try {
              const u = new URL(saved.referrer)
              referrer = u.origin + u.pathname
            } catch {}
          }
        }
      } catch {}
    }

    // Automatically detect search engines and AI tools from referrer
    if (source === 'direct' && referrer) {
      const refLower = referrer.toLowerCase()
      if (/google|bing|yahoo|duckduckgo|brave|ecosia|baidu|startpage|kagi|naver|yandex/i.test(refLower)) {
        source = 'organic'
        if (!medium) medium = 'organic'
      } else if (/chatgpt|openai/i.test(refLower)) {
        source = 'chatgpt'
        if (!medium) medium = 'ai'
      } else if (/claude|anthropic/i.test(refLower)) {
        source = 'claude'
        if (!medium) medium = 'ai'
      } else if (/perplexity/i.test(refLower)) {
        source = 'perplexity'
        if (!medium) medium = 'ai'
      } else if (/github/i.test(refLower)) {
        source = 'github'
      } else if (/reddit/i.test(refLower)) {
        source = 'reddit'
        if (!medium) medium = 'social'
      } else if (/twitter|x\.com|t\.co/i.test(refLower)) {
        source = 'twitter'
        if (!medium) medium = 'social'
      } else if (/linkedin|lnkd\.in/i.test(refLower)) {
        source = 'linkedin'
        if (!medium) medium = 'social'
      } else {
        source = 'referral'
        if (!medium) medium = 'referral'
      }
    }

    // Dark Social: Mobile in-app browsers (WhatsApp, Instagram, Telegram, LinkedIn, Discord, etc.)
    // strip the Referer header completely. Detect via User-Agent signature when no external referrer exists.
    if (source === 'direct' && !referrer) {
      const inApp = detectInAppSocial(ua)
      if (inApp) {
        source = inApp.source
        if (!medium) medium = inApp.medium
      }
    }

    const event = body.event
    if (event != null) {
      const name = event.name
      const id = typeof event.id === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(event.id) ? event.id : null
      const cta = clean(event.cta, 64)
      if (!sessionId || !id || (name !== 'page_view' && (name !== 'cta_click' || !cta || !/^[a-z0-9_-]+$/.test(cta)))) {
        return NextResponse.json({ ok: false }, { status: 400 })
      }
      await db.execute(sql`
        INSERT INTO tracker_events (id, event_name, session_id, page_path, cta_id)
        VALUES (${id}::uuid, ${name}, ${sessionId}, ${landingPath}, ${name === 'cta_click' ? cta : null})
        ON CONFLICT (id) DO NOTHING
      `)
      if (name === 'cta_click') return NextResponse.json({ ok: true })
    }

    await db.transaction(async (tx) => {
      if (sessionId) {
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${sessionId}, 0))`)
        const [existing] = await tx
          .select({ id: pageVisits.id, source: pageVisits.source, path: pageVisits.landingPath })
          .from(pageVisits)
          .where(and(
            eq(pageVisits.sessionId, sessionId),
            eq(pageVisits.isBot, false),
            gt(pageVisits.createdAt, new Date(Date.now() - 30 * 60 * 1000)),
          ))
          .orderBy(desc(pageVisits.createdAt))
          .limit(1)

        if (existing) {
          // Enrich the same landing when the browser has better evidence.
          if (source !== 'direct' && existing.path === landingPath && (explicitSource || existing.source === 'direct')) {
            await tx.update(pageVisits).set({
              source,
              medium,
              campaign,
              referrer,
            }).where(eq(pageVisits.id, existing.id))
          }
          return
        }
      }

      await tx.insert(pageVisits).values({
        sessionId,
        source,
        medium,
        campaign,
        referrer,
        landingPath,
        country: resolvedCountry,
        isBot: false,
        userAgentSnippet: clean(ua, 120),
      })
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('track insert failed:', error)
    return NextResponse.json({ ok: false }, { status: 503 })
  }
}
