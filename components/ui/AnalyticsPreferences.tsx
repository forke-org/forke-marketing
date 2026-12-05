'use client'

/**
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 * Source-Available License (Non-Commercial / Fair Source).
 */

import { useCookieConsent } from '@/components/providers/CookieConsentProvider'
import { Button } from './Button'

export function AnalyticsPreferences() {
  const { consent, acceptConsent, declineConsent } = useCookieConsent()
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={consent === 'declined'}
        onClick={() => {
          declineConsent()
          // An already loaded Google Analytics script lives until the page unloads.
          window.location.reload()
        }}
      >
        Disable analytics
      </Button>
      <Button type="button" size="sm" disabled={consent === 'accepted'} onClick={acceptConsent}>
        Enable analytics
      </Button>
      <span className="text-sm" aria-live="polite">
        {consent === 'accepted' ? 'Enabled' : consent === 'declined' ? 'Disabled' : 'No preference saved'}
      </span>
    </div>
  )
}
