/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import clsx from 'clsx'
import { Reveal, Ticker } from '@/components/landing/primitives'
import { LangLogo } from '@/components/docs/LangLogo'
import { Demo } from '@/components/docs/demos'
import { SectionHeading } from './shared'

/**
 * What Forke Mail does, in four numbered chapters. Each one plays the real interface (drawn in code, so it stays
 * sharp and light) rather than an illustration of it.
 */

const STACKS: [string, string][] = [
  ['node', 'Node.js'],
  ['nextjs', 'Next.js'],
  ['python', 'Python'],
  ['django', 'Django'],
  ['go', 'Go'],
  ['php', 'PHP'],
  ['laravel', 'Laravel'],
  ['ruby', 'Ruby'],
  ['rails', 'Rails'],
  ['rust', 'Rust'],
  ['java', 'Java'],
  ['dotnet', '.NET'],
  ['claude', 'Claude'],
  ['openai', 'ChatGPT'],
  ['cursor', 'Cursor'],
]

export function Stacks() {
  return (
    <div className="border-y border-white/[0.06] py-8">
      <p className="mb-5 text-center text-[13px] text-white/40">Works with the stack you have and the AI app you use</p>
      <Ticker
        items={STACKS.map(([id, label]) => (
          <span key={id} className="flex items-center gap-2.5 text-[15px] text-white/55">
            <LangLogo name={id} className="h-5 w-5 opacity-80 grayscale" />
            {label}
          </span>
        ))}
      />
    </div>
  )
}

type Chapter = {
  n: string
  name: string
  lead: string
  muted: string
  body: string
  points: string[]
  demo: string
  href: string
  link: string
}

const CHAPTERS: Chapter[] = [
  {
    n: '01',
    name: 'Send',
    lead: 'Transactional email',
    muted: 'that never waits in line.',
    body: 'Receipts, sign-in codes and alerts go out ahead of any broadcast. Every step of every email comes back to you as a signed webhook.',
    points: ['Idempotency keys, so a retry never sends twice', 'Templates with variables, filled in at send time', 'Signed webhooks for delivered, opened, clicked and bounced'],
    demo: 'lifecycle',
    href: '/docs/mail/sending',
    link: 'How sending works',
  },
  {
    n: '02',
    name: 'Agents',
    lead: 'Your AI app runs your email,',
    muted: 'and asks before anything real.',
    body: 'One address connects Claude, ChatGPT, Cursor and Claude Code. Test sends and reading happen on their own; real sends, broadcasts and keys wait for your yes in the chat.',
    points: ['One MCP address: mail.forke.space/mcp', 'Sign in once and pick the project it can use', 'Real sends show you the email before it goes'],
    demo: 'agent-confirm',
    href: '/docs/agents',
    link: 'Connect your AI app',
  },
  {
    n: '03',
    name: 'Deliverability',
    lead: 'Your domain, verified,',
    muted: 'and kept trusted.',
    body: 'Add five DNS records and Forke Mail checks them for you. Bounces and complaints are suppressed automatically, and you hear about trouble before sending is ever paused.',
    points: ['DKIM, SPF and DMARC checked record by record', 'Suppressions handled for you', 'Warnings come before the pause'],
    demo: 'domain',
    href: '/docs/mail/domains',
    link: 'Verify a domain',
  },
  {
    n: '04',
    name: 'Tools',
    lead: 'From your terminal',
    muted: 'to production in four commands.',
    body: 'Install the CLI, sign in, and it writes a test key to your .env and notes for your coding agent. SMTP works too, for apps that already speak it.',
    points: ['brew install forke-org/tap/forke-mail', 'Test keys check every request but never deliver', 'An API, SMTP, a CLI and an MCP server on every plan'],
    demo: 'cli',
    href: '/docs/agents/cli',
    link: 'Install the CLI',
  },
]

export default function Platform() {
  return (
    <section aria-label="What Forke Mail does" className="py-6">
      {CHAPTERS.map((c, i) => (
        <div key={c.n} id={c.name.toLowerCase()} className="grid scroll-mt-24 items-center gap-10 border-b border-white/[0.06] py-16 last:border-0 sm:py-24 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className={clsx('max-w-[480px]', i % 2 === 1 && 'lg:order-2')}>
            <p className="mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/40">
              <span className="text-accent-text">{c.n}</span>
              <span className="h-px w-8 bg-white/15" />
              {c.name}
            </p>
            <SectionHeading lead={c.lead} muted={c.muted} />
            <p className="mt-5 text-[15.5px] leading-7 text-white/55">{c.body}</p>
            <ul className="mt-6 space-y-2.5">
              {c.points.map((p) => (
                <li key={p} className="flex gap-3 text-[14px] text-white/75">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
                  {p}
                </li>
              ))}
            </ul>
            <Link href={c.href} className="group mt-7 inline-flex items-center gap-1.5 text-[14px] text-white/80 hover:text-white">
              {c.link}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <Reveal className={clsx('min-w-0', i % 2 === 1 && 'lg:order-1')}>
            <Demo name={c.demo} />
          </Reveal>
        </div>
      ))}
    </section>
  )
}
