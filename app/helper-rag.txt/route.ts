/** Copyright (c) 2026 Forke Inc. (https://www.forke.space/) */

import { createHash } from 'node:crypto'
import TurndownService from 'turndown'
import { getPublishedCorpus } from '@/lib/published-corpus'
import { publicMarketingPages } from '@/lib/public-marketing-pages'

export const dynamic = 'force-dynamic'

const SITE = 'https://www.forke.space'
const MAIL = 'https://mail.forke.space'
const STATUS = 'https://status.forke.space'

async function readPublic(url: string, type: string) {
  const response = await fetch(url, {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(12_000),
    headers: { Accept: type, 'User-Agent': 'ForkeCorpusBot/1.0' },
  })
  if (!response.ok || !response.headers.get('content-type')?.includes(type)) {
    throw new Error(`Invalid public source: ${url} (${response.status})`)
  }
  const body = await response.text()
  if (!body.trim()) throw new Error(`Empty public source: ${url}`)
  return body
}

async function getPage(url: string, source: string, markdown: TurndownService) {
  const html = await readPublic(url, 'text/html')
  const body = html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1]
  if (!body) throw new Error(`Missing page body: ${source}`)
  const content = markdown.turndown(body)
  if (!content.trim()) throw new Error(`Missing page text: ${source}`)
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]
  return `Source: ${source}\nType: public page\n\n${title ? '# ' + markdown.turndown(title) + '\n\n' : ''}${content}`
}

async function getContent() {
  const local = `http://127.0.0.1:${process.env.PORT || 3000}`
  const markdown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' })
  markdown.remove(['script', 'style', 'iframe', 'noscript', 'template', 'nav', 'footer'])
  markdown.addRule('hidden-content', {
    filter: (node) => node.nodeName.toLowerCase() === 'svg' || node.hasAttribute('hidden') || node.getAttribute('aria-hidden') === 'true',
    replacement: () => '',
  })
  const pages = publicMarketingPages.filter(({ path }) => path !== '/blogs' && path !== '/changelog')
  const [corpus, sitePages, mailPage, mailGuide, pricing, statusGuide] = await Promise.all([
    getPublishedCorpus(),
    Promise.all(pages.map(({ path }) => getPage(local + (path || '/'), SITE + (path || '/'), markdown))),
    getPage(MAIL + '/', MAIL + '/', markdown),
    readPublic(MAIL + '/llms.txt', 'text/plain'),
    readPublic(MAIL + '/api/public/pricing', 'application/json'),
    readPublic(STATUS + '/llms.txt', 'text/plain'),
  ])
  return [
    '# Forke public knowledge corpus',
    'Published product pages, policies, documentation, articles, and changelog entries. For current Mail prices and limits, use the public pricing data below. For current service availability, fetch https://status.forke.space/status.json.',
    corpus.trim(),
    '## Public product pages and policies',
    ...sitePages,
    mailPage,
    `Source: ${MAIL}/llms.txt\nType: Forke Mail guide\n\n${mailGuide.trim()}`,
    `Source: ${MAIL}/api/public/pricing\nType: current plan data\n\n\`\`\`json\n${JSON.stringify(JSON.parse(pricing), null, 2)}\n\`\`\``,
    `Source: ${STATUS}/llms.txt\nType: Forke Status guide\n\n${statusGuide.trim()}`,
  ].join('\n\n---\n\n') + '\n'
}

export async function GET(request: Request) {
  try {
    const content = await getContent()
    const etag = '"' + createHash('sha256').update(content).digest('hex') + '"'
    const headers = {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=60, must-revalidate',
      ETag: etag,
    }
    const validators = request.headers.get('if-none-match')?.split(',').map((tag) => tag.trim().replace(/^W\//, ''))
    if (validators?.includes(etag) || validators?.includes('*')) {
      return new Response(null, { status: 304, headers })
    }
    return new Response(content, { headers })
  } catch (error) {
    console.error('Failed to build public knowledge corpus', error)
    return new Response('The public knowledge corpus is temporarily unavailable. Retry the request and retain the previous index.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    })
  }
}
