/**
 * @fileoverview Forke Platform - Dynamic llms-full.txt standard endpoint
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 */

import { NextResponse } from 'next/server'
import TurndownService from 'turndown'
import { getPublishedBlogCorpus } from '@/lib/blog-actions'
import { getPublishedChangelogs } from '@/lib/actions/changelog-actions'
import { ALL_ARTICLES, getArticleMarkdown } from '@/app/(marketing)/docs/content'

export const dynamic = 'force-dynamic'

function loadPublishedContent() {
  return Promise.all([getPublishedBlogCorpus(), getPublishedChangelogs({ strict: true })])
}

export async function GET() {
  let published: Awaited<ReturnType<typeof loadPublishedContent>>
  try {
    published = await loadPublishedContent()
  } catch {
    return new NextResponse('Published content is temporarily unavailable.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    })
  }
  const [blogs, changelogs] = published
  const markdown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' })
  markdown.remove(['script', 'style', 'iframe'])
  markdown.keep(['table'])

  const blogSection = blogs
    .map((b) => {
      const date = b.publishedAt ? new Date(b.publishedAt).toISOString().split('T')[0] : ''
      return `### ${b.title}
- URL: https://www.forke.space/blogs/${b.slug}
- Author: ${b.authorName || 'The Forke Team'}
- Published: ${date}

${markdown.turndown(b.contentHtml ?? '')}
`
    })
    .join('\n')

  const changelogSection = changelogs.map((entry) => {
    const improvements = entry.improvements.length
      ? '\n#### Improvements\n' + entry.improvements.map((item) => '- ' + item).join('\n')
      : ''
    const fixes = entry.fixes.length
      ? '\n#### Fixes\n' + entry.fixes.map((item) => '- ' + item).join('\n')
      : ''
    return `### ${entry.title}
- URL: https://www.forke.space/changelog#${entry.slug}
- Published: ${entry.publishedAt.slice(0, 10)}

${entry.description}
${improvements}
${fixes}
`
  }).join('\n---\n\n')

  const docsSection = ALL_ARTICLES
    .map((a) => {
      const md = getArticleMarkdown(a.slug)
      return `### ${a.title}
- URL: https://www.forke.space/docs/${a.slug}
- Description: ${a.description}

${md || ''}
`
    })
    .join('\n---\n\n')

  const content = `# Forke Platform: Full Documentation for LLMs (forke.space)

> Forke is a developer-only micro-task and bounty marketplace. Engineers claim bite-sized coding tasks (30 minutes to 4 hours), ship real code via Git pull requests, level up their engineering tier, and receive instant UPI payouts upon approval.

Canonical Website: https://www.forke.space/
Organization: Forke Inc.

---

## 1. Platform Overview & Philosophy

Forke eliminates traditional freelancing friction: no bidding wars, no hourly tracking, no bloated proposals. Instead, engineering work is broken down into scoped, discrete micro-tasks (30 minutes to 4 hours) with transparent requirements and upfront escrow guarantees.

### Key Pillars:
1. **Developer Autonomy**: Engineers claim tasks that match their skill level and interest from a level-gated feed.
2. **Upfront Escrow Guarantee**: Bounties are funded before any work begins, ensuring zero risk of unpaid contributions.
3. **Automated Review & GitHub Integration**: All code submissions occur via GitHub pull requests in isolated branches against the target project repository.
4. **Verified Reputation**: Developers build GitHub-backed track records with verifiable commits and earned XP levels.
5. **Instant UPI Payouts**: The moment a pull request is approved and merged upstream, the bounty is released directly to the engineer.

---

## 2. Developer Progression & Levels

Developers climb 25 levels in 5 tiers by earning XP from approved submissions, code quality and consistency. A task only appears in a developer's feed when they pass all three gates: level, skill tier and trust score. Every level, its XP threshold and its unlocks are listed at https://www.forke.space/levels.

### Forke Mail plans

Forke Mail (https://mail.forke.space) is Forke's email platform: transactional email API, SMTP, broadcasts, templates, workflows, webhooks, a CLI and an MCP server. One monthly allowance covers transactional email and broadcasts.

| Plan | Price per month | Emails per month | Contacts | Domains | Webhooks | Data kept |
| --- | --- | --- | --- | --- | --- | --- |
| Hobby | Free | 3,000 (100 a day) | 1,000 | 3 | 1 | 30 days |
| Indie | $7 or ₹700 | 20,000 | 5,000 | 5 | 3 | 30 days |
| Team | $15 or ₹1,500 | 60,000 | 15,000 | 20 | 10 | 60 days |
| Business | $75 or ₹7,500 | 200,000 | 75,000 | 1,000 | 20 | 90 days |
| Enterprise | Custom | Custom | Custom | Custom | Custom | Custom |

- Team seats include the owner: Hobby 1, Indie 2, Team 5, Business 100, Enterprise custom. Pending invitations reserve a seat. In Settings → Billing, buy prepaid extras with a slider in blocks of 1,000 for $0.70 (₹70). Monthly add-on caps: Indie 4,000, Team 12,000, Business 40,000. Credits expire at the next UTC monthly reset.
- Yearly billing: 2 months free. New workspaces get a 14-day Team trial, then move to Hobby unless they subscribe.
- Dedicated IP add-on for Business: $30 (₹3,000) a month.
- Payments through Razorpay (card or UPI); India is billed in INR, other countries in USD.
- Cancel anytime; the plan runs to the end of the paid period. Policies: https://www.forke.space/terms, https://www.forke.space/refund, https://www.forke.space/privacy.

---

## 3. Core Technical Documentation

${docsSection}

---

## 4. Engineering Articles & Thought Leadership

${blogSection}

---

## 5. Published Changelog

${changelogSection}

---

## 6. Official Endpoints & Feeds

- Homepage: https://www.forke.space/
- What is Forke: https://www.forke.space/whats-forke
- Levels: https://www.forke.space/levels
- Engineering Blogs: https://www.forke.space/blogs
- RSS Feed: https://www.forke.space/feed.xml
- Sitemap: https://www.forke.space/sitemap.xml
- Compact LLM Index: https://www.forke.space/llms.txt
`

  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=60, must-revalidate',
    },
  })
}
