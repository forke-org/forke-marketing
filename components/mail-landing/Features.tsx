/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import type { LucideIcon } from 'lucide-react'
import { BarChart3, FileText, Megaphone, Plug, ShieldCheck, Webhook, Workflow, Zap } from 'lucide-react'
import { Reveal, Section } from '@/components/landing/primitives'
import { Kicker, SectionHeading } from './shared'

type Feature = { icon: LucideIcon; title: string; body: string; wide?: boolean; detail?: string[] }

const FEATURES: Feature[] = [
  {
    icon: Zap,
    title: 'Transactional that never waits',
    body: 'Sign-in codes, receipts and password resets jump ahead of every broadcast, so a big newsletter never delays a login.',
    wide: true,
    detail: ['Priority lane', 'Idempotency keys', '60-second duplicate guard'],
  },
  {
    icon: Megaphone,
    title: 'Broadcasts on the same plan',
    body: 'Newsletters and announcements to everyone, a tag or a segment, with one-click unsubscribe built in.',
    wide: true,
    detail: ['Segments that update themselves', 'CSV import up to 50,000 rows', 'One-click unsubscribe'],
  },
  { icon: FileText, title: 'Templates', body: 'Reusable designs with {{variables}}, filled in at send time and escaped for you.' },
  { icon: Workflow, title: 'Workflows', body: 'Events from your app start onboarding or reminder sequences with wait and send steps.' },
  { icon: Webhook, title: 'Webhooks and events', body: 'Deliveries, opens, clicks, bounces and complaints, signed and sent straight to your app.' },
  { icon: Plug, title: 'SMTP', body: 'Plug Forke Mail into any app or tool that already speaks SMTP, over STARTTLS or TLS.' },
  {
    icon: ShieldCheck,
    title: 'Deliverability built in',
    body: 'Domain set-up is guided, bounces and complaints are suppressed for you, and every broadcast gets a spam check first.',
    wide: true,
    detail: ['SPF and DKIM', 'Automatic suppression', 'Warm-up for new projects'],
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    body: 'Sends, deliveries, opens and clicks over 1, 7, 30 or 90 days, split between transactional email and broadcasts.',
    wide: true,
    detail: ['Per-stream split', 'Daily series', 'Live status page'],
  },
]

function Card({ f, i }: { f: Feature; i: number }) {
  const Icon = f.icon
  return (
    <Reveal delay={(i % 4) * 70} className={f.wide ? 'md:col-span-2' : undefined}>
      <div className="group relative h-full overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.015] p-6 transition-colors hover:border-white/[0.13] hover:bg-white/[0.025]">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: 'radial-gradient(closest-side, rgba(255,122,0,0.10), transparent)' }}
        />
        <span className="grid h-9 w-9 place-items-center rounded-[10px] border border-white/[0.08] bg-white/[0.03]">
          <Icon className="h-4 w-4 text-accent-text" />
        </span>
        <h3 className="mt-5 text-[17px] font-medium tracking-[-0.01em] text-ink">{f.title}</h3>
        <p className="mt-2 text-[14.5px] leading-6 text-white/50">{f.body}</p>
        {f.detail ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {f.detail.map((d) => (
              <span key={d} className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-white/55">
                {d}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </Reveal>
  )
}

export default function Features() {
  return (
    <Section id="features">
      <div className="px-6 pb-16 pt-20 sm:px-12 sm:pb-20 sm:pt-28">
        <div className="max-w-[640px]">
          <Kicker>Everything included</Kicker>
          <SectionHeading lead="Both kinds of email." muted="One account, one allowance." />
          <p className="mt-6 text-[16px] leading-7 text-white/50">
            Every plan, including the free one, gets the whole product. Higher plans only raise the limits.
          </p>
        </div>
        <div className="mt-12 grid gap-3 md:grid-cols-4">
          {FEATURES.map((f, i) => (
            <Card key={f.title} f={f} i={i} />
          ))}
        </div>
      </div>
    </Section>
  )
}
