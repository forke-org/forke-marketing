/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */


/**
 * The markdown agents read: /docs/<page>.md, llms-full.txt and the docs MCP server. Directives become plain
 * markdown, links become absolute, demos (which only make sense on screen) are dropped,.
 */

export const SITE = 'https://www.forke.space'


const absolute = (href: string) => (href.startsWith('/') ? SITE + href : href)

function generated(name: string): string {
  return ''
}

export function toAgentMarkdown(source: string): string {
  const out: string[] = []
  let inCode = false
  let inCards = false
  let step = 0
  let inSteps = false
  for (const line of source.split('\n')) {
    if (line.startsWith('```')) inCode = !inCode
    if (inCode || line.startsWith('```')) {
      out.push(line)
      continue
    }
    if (line.startsWith(':::steps')) {
      inSteps = true
      step = 0
      continue
    }
    if (line.startsWith(':::cards')) {
      inCards = true
      continue
    }
    const details = line.match(/^:::details (.+)$/)
    if (details) {
      out.push(`#### ${details[1]}`)
      continue
    }
    if (line.trim() === ':::') {
      inCards = false
      inSteps = false
      continue
    }
    if (inCards) {
      const m = line.match(/^- \[([^\]]+)\]\(([^)]+)\)\s*(?:—|-)?\s*(.*?)\s*(\{[^}]*\})?\s*$/)
      if (m) out.push(`- [${m[1]}](${absolute(m[2])}): ${m[3]}`)
      continue
    }
    if (inSteps && line.startsWith('### ')) {
      out.push(`### Step ${++step}: ${line.slice(4)}`)
      continue
    }
    const image = line.match(/^::image\{(.*)\}\s*$/)
    if (image) {
      const a = Object.fromEntries([...image[1].matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]))
      out.push(`![${a.alt ?? ''}](${absolute(a.src)})${a.caption ? `\n\n*${a.caption}*` : ''}`)
      continue
    }
    if (/^::demo/.test(line)) continue
    const gen = line.match(/^::(languages|prompts|tools)\s*$/)
    if (gen) {
      out.push(generated(gen[1]))
      continue
    }
    out.push(line.replace(/\]\((\/[^)]*)\)/g, (_, href) => `](${absolute(href)})`))
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

export function pageAgentMarkdown(page: { path: string; meta: { title: string; description: string }; source: string }): string {
  const url = `${SITE}/docs${page.path ? '/' + page.path : ''}`
  const body = toAgentMarkdown(page.source)
  return `# ${page.meta.title}\n\n> ${page.meta.description}\n\n${body}\n\n---\n\nSource: ${url}\nAll docs for agents: ${SITE}/docs/llms.txt · Full text: ${SITE}/docs/llms-full.txt · Search them over MCP: ${SITE}/docs/mcp\n`
}
