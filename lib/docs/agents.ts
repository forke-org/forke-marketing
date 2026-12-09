/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import { ALL_ITEMS, LEGACY, TABS } from './nav'
import { getPage, searchIndex } from './load'
import { pageAgentMarkdown, SITE } from './agent-markdown'

/** Everything served to agents: llms.txt, llms-full.txt, the skill file, and the text behind the docs MCP tools. */

const pageUrl = (p: string) => `${SITE}/docs${p ? '/' + p : ''}`

export function markdownFor(path: string): string | null {
  // pages from the previous docs keep answering at their old addresses
  const page = getPage(LEGACY[path] ?? path)
  if (!page && path === '') return llmsIndex()
  return page ? pageAgentMarkdown(page) : null
}

export function llmsIndex(): string {
  const parts = [
    '# Forke Docs',
    '',
    '> Documentation for Forke, a marketplace where developers claim scoped coding tasks, ship them as pull requests through an AI-assisted review pipeline and get paid by UPI from escrow.',
    '',
    'How to read these docs as an agent:',
    `- Add \`.md\` to any page address for clean markdown, for example ${SITE}/docs/forke/claiming.md. Requests with \`Accept: text/markdown\` get markdown too.`,
    `- ${SITE}/docs/llms-full.txt is every page in one file.`,
    `- ${SITE}/docs/mcp is a docs MCP server (Streamable HTTP, no sign-in) with search_docs and read_page tools.`,
    '',
  ]
  for (const tab of TABS.filter((t) => t.groups.length)) {
    parts.push(`## ${tab.title}`, '', tab.description, '')
    for (const g of tab.groups) {
      parts.push(`### ${g.title}`, '')
      for (const item of g.items) {
        const page = getPage(item.path)
        parts.push(`- [${page?.meta.title ?? item.title}](${pageUrl(item.path)}.md)${page?.meta.description ? `: ${page.meta.description}` : ''}`)
      }
      parts.push('')
    }
  }
  return parts.join('\n')
}

export function llmsFull(): string {
  return [llmsIndex(), ...ALL_ITEMS.map((i) => markdownFor(i.path)).filter(Boolean)].join('\n\n---\n\n')
}

export function searchDocs(query: string, limit = 8) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return searchIndex()
    .map((e) => {
      let score = 0
      for (const w of words) {
        if (e.title.toLowerCase().includes(w)) score += 10
        if (e.headings.some((h) => h.toLowerCase().includes(w))) score += 5
        if (e.description.toLowerCase().includes(w)) score += 3
        if (e.text.toLowerCase().includes(w)) score += 1
      }
      return { e, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ e }) => ({ path: e.path, title: e.title, description: e.description, url: pageUrl(e.path), section: `${e.tab} › ${e.group}` }))
}
