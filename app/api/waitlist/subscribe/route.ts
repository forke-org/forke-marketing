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
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { subscribers, pageVisits } from '@/lib/db/schema'
import { z } from 'zod'
import { trackForkeMailEvent } from '@/lib/mail'
import { and, desc, eq, gte } from 'drizzle-orm'
import { logAudit } from '@/lib/actions/audit-actions'
import { readAttributionCookie, normalizeSource, readSessionId } from '@/lib/utils/attribution'
import { getCountry } from '@/lib/utils/analytics'

export const runtime = 'nodejs'

const emailSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  source: z.string().trim().max(64).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, source } = emailSchema.parse(body)

    const consent = getAnalyticsConsent(request.cookies) === 'accepted'
    const attribution = await readAttributionCookie()
    const sessionId = await readSessionId()
    const [landing] = sessionId ? await db
      .select({ source: pageVisits.source, country: pageVisits.country })
      .from(pageVisits)
      .where(and(eq(pageVisits.sessionId, sessionId), eq(pageVisits.isBot, false),
        gte(pageVisits.createdAt, new Date(Date.now() - 30 * 60 * 1000))))
      .orderBy(desc(pageVisits.createdAt))
      .limit(1)
      .catch(() => []) : []
    // Without analytics consent we don't know where someone came from; saying "direct" would pass a guess off as data.
    const channel = !consent ? 'no_consent' : attribution.source !== 'direct'
      ? attribution.source
      : landing?.source && landing.source !== 'direct' ? landing.source : normalizeSource(source)
    // Country is a coarse fact about the signup itself (from the edge, never the IP), kept even without analytics consent.
    const country = getCountry(request.headers) || (consent ? attribution.country || (landing?.country === 'XX' ? null : landing?.country) : null)

    const [joined] = await db.insert(subscribers).values({
      email,
      source: channel,
      attribution: {
        waitlist: true,
        ...(attribution.medium && { medium: attribution.medium }),
        ...(attribution.campaign && { campaign: attribution.campaign }),
        ...(attribution.referrer && { referrer: attribution.referrer }),
        ...(attribution.landingPage && { landingPage: attribution.landingPage }),
        ...(sessionId && { sessionId }),
        ...(country && { country }),
      },
    }).onConflictDoNothing().returning({ id: subscribers.id })

    if (!joined) return NextResponse.json({ success: true, message: "You're already on the list!" })

    // Log the event explicitly for the activity feed
    await logAudit({
      category: 'system',
      action: 'subscriber.joined',
      target: email,
      actorName: 'system'
    })

    // Forke Mail's "Waitlist welcome" workflow sends the welcome now and a follow-up 3 days later.
    await trackForkeMailEvent(email, 'subscriber.joined', { source: channel }, ['Forke Subscribers'])

    return NextResponse.json({ success: true, message: "You're on the list!" })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: error.issues[0]?.message || 'Invalid input' },
        { status: 400 }
      )
    }
    console.error('Waitlist subscribe error:', error)
    return NextResponse.json(
      { success: false, message: 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}
