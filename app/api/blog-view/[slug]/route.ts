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
import { incrementBlogView } from '@/lib/blog-actions'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (getAnalyticsConsent(req.cookies) !== 'accepted') {
    return NextResponse.json({ ok: true })
  }
  const { slug } = await params
  await incrementBlogView(slug)
  return NextResponse.json({ ok: true })
}
