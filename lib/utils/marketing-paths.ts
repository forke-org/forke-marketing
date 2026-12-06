/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

const RESERVED_NON_MARKETING_PREFIXES = [
  '/admin',
  '/api',
  '/dashboard',
  '/tasks',
  '/earnings',
  '/escrow',
  '/submissions',
  '/notifications',
  '/settings',
  '/messages',
  '/support',
  '/developers',
  '/onboarding',
  '/post-task',
  '/ide',
  '/auth',
  '/signin',
  '/register',
  '/checkout',
  '/setup',
  '/login',
  '/logout',
  '/profile',
  '/actuator',
  '/wp-',
  '/wp',
  '/php',
  '/env',
  '/.env',
  '/.ssh',
  '/.git',
  '/id_rsa',
  '/Jenkinsfile',
  '/owa',
  '/solr',
  '/graphql',
  '/account',
  '/signup',
  '/feed',
  '/fetch',
  '/proxy',
  '/error_log',
  '/server-status',
  '/nginx_status',
  '/dns-query',
  '/aaa9',
  '/aab9',
  '/Dr0v',
  '/redirect',
  '/read',
  '/version',
  '/management',
  '/console',
  '/wiki',
  '/adfa',
  '/WebInterface',
  '/download',
  '/raw',
  '/screenshot',
  '/_',
]

const STATIC_MARKETING_PATHS = new Set([
  '/',
  '/whats-forke',
  '/levels',
  '/waitlist',
  '/pricing',
  '/changelog',
  '/contact',
  '/privacy',
  '/terms',
  '/refund',
  '/mcp',
  '/blogs',
  '/blog',
  '/docs',
  '/docs-demo',
  '/forke-mail',
])

export function isPublicMarketingRoute(pathname: string): boolean {
  if (!pathname || pathname === '') return false
  const cleanPath = pathname.split('?')[0].replace(/\/+$/, '') || '/'

  // Explicitly reject any reserved / admin / dashboard / internal paths
  for (const prefix of RESERVED_NON_MARKETING_PREFIXES) {
    if (cleanPath === prefix || cleanPath.startsWith(`${prefix}/`) || cleanPath.startsWith(prefix)) {
      return false
    }
  }

  // Reject files, manifests, icons, images, probes
  if (
    cleanPath.includes('.') ||
    cleanPath.endsWith('/opengraph-image') ||
    cleanPath.includes('env') ||
    cleanPath.includes('probe') ||
    cleanPath.includes('config')
  ) {
    return false
  }

  // Allow static marketing landing pages
  if (STATIC_MARKETING_PATHS.has(cleanPath)) {
    return true
  }

  // Allow blog posts: /blogs/:slug or /blog/:slug
  if (cleanPath.startsWith('/blogs/') || cleanPath.startsWith('/blog/')) {
    const slug = cleanPath.replace(/^\/(blogs|blog)\//, '')
    return slug.length > 0 && !slug.includes('/') && /^[a-zA-Z0-9_-]+$/.test(slug)
  }

  if (/^\/docs-demo(?:\/[a-zA-Z0-9_-]+)+$/.test(cleanPath)) return true

  // Allow documentation pages: /docs/:slug
  if (cleanPath.startsWith('/docs/')) {
    const docSlug = cleanPath.replace(/^\/docs\//, '')
    return docSlug.length > 0 && !docSlug.includes('/') && /^[a-zA-Z0-9_-]+$/.test(docSlug)
  }

  // Allow public creator / developer profile: /:username (minimum 2 chars, alphanumeric)
  const username = cleanPath.slice(1)
  if (/^[a-zA-Z0-9][a-zA-Z0-9_-]{1,38}$/.test(username)) {
    if (
      username.startsWith('wp') ||
      username.startsWith('actuator') ||
      username.includes('test') ||
      username.length < 2
    ) {
      return false
    }
    return true
  }

  return false
}
 
export function isCreatorProfilePath(pathname: string): boolean {
  const cleanPath = pathname.split('?')[0].replace(/\/+$/, '') || '/'
  return !STATIC_MARKETING_PATHS.has(cleanPath) && /^[a-zA-Z0-9][a-zA-Z0-9_-]{1,38}$/.test(cleanPath.slice(1))
}

