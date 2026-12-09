/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

// Emails from the website are sent by senvor workflows. The site only records
// what happened (an event); the workflow picks the template and timing.

const unquote = (v: string) => v.replace(/^["']|["']$/g, '')

function eventsUrl(): string {
  const api = unquote(process.env.SENVOR_API_URL || 'https://app.usesenvor.com/api/compat').replace(/\/+$/, '')
  return `${api.replace(/\/api\/compat$/, '')}/api/events`
}

export async function trackEmailEvent(email: string, event: string, data?: Record<string, string>, tags?: string[]): Promise<void> {
  const apiKey = unquote(process.env.SENVOR_API_KEY || '')
  if (!apiKey || !email) return
  try {
    const res = await fetch(eventsUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ email, event, data: data || {}, tags: tags || [] }),
    })
    if (!res.ok) console.error(`senvor event ${event} failed (${res.status}):`, await res.text())
  } catch (error) {
    console.error(`senvor event ${event} failed:`, error)
  }
}
