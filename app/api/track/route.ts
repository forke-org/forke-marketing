/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { eq, and, gt, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { pageVisits, users } from '@/lib/db/schema'
import { normalizeSource } from '@/lib/utils/attribution'
import { detectInAppSocial } from '@/lib/utils/in-app-social'
import { getCountry, detectBot } from '@/lib/utils/analytics'
import { isPublicMarketingRoute } from '@/middleware'

/** Validate a 2-letter ISO country code coming from edge headers or body. */
function cleanCountry(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const code = raw.trim().toUpperCase()
  return /^[A-Z]{2}$/.test(code) ? code : null
}

/** Paths that only count as a visit when they are someone's profile: a single segment that is not a known page. */
const KNOWN_PAGES = new Set(['', 'levels', 'whats-forke', 'docs', 'blogs', 'blog', 'changelog', 'contact', 'waitlist', 'privacy', 'terms', 'refund', 'register', 'signin', 'checkout'])
function isProfileLikePath(path: string): boolean {
  const p = path.split('?')[0].replace(/\/+$/, '')
  const parts = p.split('/').filter(Boolean)
  return parts.length === 1 && !KNOWN_PAGES.has(parts[0].toLowerCase())
}

function clean(raw: unknown, max: number): string | null {
  if (typeof raw !== 'string') return null
  const v = raw.trim().slice(0, max)
  return v || null
}

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const consent = req.cookies.get('forke_cookie_consent')?.value
    if (consent === 'declined') {
      return NextResponse.json({ ok: true, skipped: 'consent_declined' })
    }

    const body = await req.json().catch(() => ({}))

    const ua = req.headers.get('user-agent')
    // The middleware pings this route over 127.0.0.1, so the visitor's real host arrives in x-forke-host.
    const host = req.headers.get('x-forke-host') || req.headers.get('x-forwarded-host') || req.headers.get('host')
    const landingPath = clean(body.landingPath, 255) || '/'

    // headers of the original page request, forwarded by the middleware (absent when the browser pings us itself)
    const signals = req.headers.has('x-forke-sec-fetch-mode')
      ? { secFetchMode: req.headers.get('x-forke-sec-fetch-mode') || '', acceptLanguage: req.headers.get('x-forke-accept-language') || '' }
      : undefined
    let botResult = detectBot(ua, landingPath, host, signals)

    // a one-word path is only a visit if it is a real profile; otherwise it is a scanner guessing (/metrics, /Dockerfile)
    if (!botResult.isBot) {
      const seg = landingPath.split('?')[0].replace(/\/+$/, '').slice(1)
      if (isProfileLikePath(landingPath) && seg) {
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
      cleanCountry(body.country) ??
      cleanCountry(req.headers.get('cf-ipcountry')) ??
      cleanCountry(req.headers.get('x-country-code')) ??
      cleanCountry(req.headers.get('x-real-ip-country')) ??
      getCountry(req.headers) ??
      'IN'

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

    if (!isPublicMarketingRoute(landingPath)) {
      return NextResponse.json({ ok: true, skipped: 'non_marketing_route' })
    }

    // Resolve sessionId from body, cookie, or header
    const sessionId =
      clean(body.sessionId, 64) ||
      clean(req.cookies.get('forke_session')?.value, 64) ||
      clean(req.headers.get('x-forke-session'), 64) ||
      null

    const referrer = clean(body.referrer, 255)
    let source = normalizeSource(typeof body.source === 'string' ? body.source : null)
    const explicitSource = body.explicitSource === true && source !== 'direct'
    let medium = clean(body.medium, 64)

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

    // Active session deduplication: record 1 visit per active 30-minute session
    if (sessionId) {
      const existing = await db
        .select({ id: pageVisits.id, source: pageVisits.source, referrer: pageVisits.referrer })
        .from(pageVisits)
        .where(
          and(
            eq(pageVisits.sessionId, sessionId),
            gt(pageVisits.createdAt, new Date(Date.now() - 30 * 60 * 1000))
          )
        )
        .limit(1)

      if (existing.length > 0) {
        // An explicit tag wins over inferred attribution within the active session.
        if (source !== 'direct' && (explicitSource || existing[0].source === 'direct')) {
          await db
            .update(pageVisits)
            .set({
              source,
              medium,
              campaign: clean(body.campaign, 64),
              referrer,
            })
            .where(and(
              eq(pageVisits.id, existing[0].id),
              explicitSource ? undefined : eq(pageVisits.source, 'direct'),
            ))
        }
        return NextResponse.json({ ok: true, skipped: 'session_active' })
      }
    }

    // Rapid duplicate debounce: prevent duplicate records within a 15-second window
    if (!sessionId) {
      const recentDupe = await db
        .select({ id: pageVisits.id })
        .from(pageVisits)
        .where(
          and(
            eq(pageVisits.landingPath, landingPath),
            gt(pageVisits.createdAt, new Date(Date.now() - 15 * 1000))
          )
        )
        .limit(1)

      if (recentDupe.length > 0) {
        return NextResponse.json({ ok: true, skipped: 'rapid_duplicate' })
      }
    }

    await db.insert(pageVisits).values({
      sessionId,
      source,
      medium,
      campaign: clean(body.campaign, 64),
      referrer,
      landingPath,
      country: resolvedCountry,
      isBot: false,
      botCategory: null,
      botName: null,
      userAgentSnippet: clean(ua, 120),
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    // Tracking must never break a page load, swallow and report 200.
    console.error('track insert failed:', error)
    return NextResponse.json({ ok: false }, { status: 200 })
  }
}
