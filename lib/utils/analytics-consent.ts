/**
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 * Source-Available License (Non-Commercial / Fair Source).
 */
export function getAnalyticsConsent(cookies: { get(name: string): { value: string } | undefined }) {
  return cookies.get('forke_analytics_consent')?.value ?? cookies.get('forke_cookie_consent')?.value
}
