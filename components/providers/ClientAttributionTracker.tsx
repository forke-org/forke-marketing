'use client'

/**
 * @fileoverview Forke Platform - Client-Side Search Engine & External Referrer Attribution Tracker
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 */

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { isPublicMarketingRoute } from '@/lib/utils/marketing-paths'
import { useCookieConsent } from './CookieConsentProvider'

/** The visit's session id. Each call pushes expiry 30 minutes out, so a session only ends after 30 idle minutes. */
function sessionId(): string {
  const id = document.cookie.match(/(?:^|; )forke_session=([^;]+)/)?.[1] || crypto.randomUUID()
  const domain = location.hostname === 'forke.space' || location.hostname.endsWith('.forke.space')
    ? '; Domain=forke.space; Secure'
    : ''
  document.cookie = `forke_session=${id}; Path=/; Max-Age=1800; SameSite=Lax${domain}`
  return id
}

function postVisit(payload: object) {
  const body = JSON.stringify(payload)
  const send = () => fetch('/api/track', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    keepalive: true,
    body,
  })
  void send().then((response) => {
    if (response.status >= 500) return send()
  }, send).catch(() => {})
}

export function ClientAttributionTracker() {
  const { consent } = useCookieConsent()
  const pathname = usePathname()
  const lastPath = useRef<string | null>(null)

  useEffect(() => {
    if (consent !== 'accepted' || !pathname || !isPublicMarketingRoute(pathname)) {
      lastPath.current = null
      return
    }

    if (lastPath.current === pathname) return
    const initial = lastPath.current === null
    lastPath.current = pathname
    const params = new URLSearchParams(location.search)
    const source = params.get('source') || params.get('utm_source') || params.get('ref')
    postVisit({
      sessionId: sessionId(),
      landingPath: pathname,
      explicitSource: Boolean(source),
      source,
      medium: params.get('utm_medium'),
      campaign: params.get('utm_campaign'),
      referrer: initial ? document.referrer : undefined,
      event: { id: crypto.randomUUID(), name: 'page_view' },
    })
  }, [consent, pathname])

  useEffect(() => {
    if (consent !== 'accepted' || !pathname || !isPublicMarketingRoute(pathname)) return
    const trackClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return
      const cta = e.target.closest<HTMLElement>('[data-track-cta]')?.dataset.trackCta
      if (cta) postVisit({
        sessionId: sessionId(),
        landingPath: pathname,
        event: { id: crypto.randomUUID(), name: 'cta_click', cta },
      })
    }
    document.addEventListener('click', trackClick, true)
    return () => document.removeEventListener('click', trackClick, true)
  }, [consent, pathname])

  return null
}
