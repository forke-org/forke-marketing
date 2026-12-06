/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import clsx from 'clsx'
import { Reveal, Section } from '@/components/landing/primitives'
import { Kicker, SectionHeading } from './shared'

type Row = { name: string; free: string; v20: string; v50: string; v200: string; extra: string; us?: boolean }

const ROWS: Row[] = [
  { name: 'Forke Mail', free: '3,000 a month, forever', v20: '$7', v50: '$15', v200: '$75', extra: '$0.70', us: true },
  { name: 'Resend', free: '3,000 a month, forever', v20: '$20', v50: '$20', v200: '$160', extra: '$0.90' },
  { name: 'SendGrid', free: '60-day trial only', v20: 'from $19.95', v50: 'from $19.95', v200: 'Not listed', extra: 'Not listed' },
  { name: 'Mailgun', free: '100 a day', v20: '$33', v50: '$35', v200: '$200', extra: '$1.10–1.80' },
  { name: 'Postmark', free: '100 a month', v20: '$29.50', v50: '$66', v200: '$246', extra: '$1.20–1.80' },
]

const COLS: { key: keyof Row; label: string; num?: boolean }[] = [
  { key: 'free', label: 'Free plan' },
  { key: 'v20', label: '20k emails / mo', num: true },
  { key: 'v50', label: '50k emails / mo', num: true },
  { key: 'v200', label: '200k emails / mo', num: true },
  { key: 'extra', label: 'Extra, per 1,000', num: true },
]

export default function Compare() {
  return (
    <Section id="compare">
      <div className="px-6 pb-16 pt-20 sm:px-12 sm:pb-20 sm:pt-28">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-[620px]">
            <Kicker>How we compare</Kicker>
            <SectionHeading lead="More email for the money." muted="Newsletters included." />
          </div>
          <Reveal className="rounded-2xl border border-accent/25 bg-accent/[0.05] p-5 lg:w-[340px]">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-accent-text">Sending newsletters too?</p>
            <p className="mt-2 text-[14px] leading-6 text-white/65">
              50,000 emails a month plus newsletters to 15,000 contacts:
            </p>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-[30px] font-medium tracking-[-0.03em] text-white">$15</span>
              <span className="text-[14px] text-white/40">on Forke Mail Team, vs <s className="text-white/55">$140</s> on Resend Pro + Marketing</span>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-12">
          <div className="no-scrollbar overflow-x-auto rounded-2xl border border-white/[0.07]">
            <table className="w-full min-w-[760px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="bg-white/[0.02]">
                  <th className="px-5 py-3.5 font-mono text-[10.5px] font-normal uppercase tracking-[0.14em] text-white/40">Platform</th>
                  {COLS.map((c) => (
                    <th key={c.key} className={clsx('px-5 py-3.5 font-mono text-[10.5px] font-normal uppercase tracking-[0.14em] text-white/40', c.num && 'text-right')}>
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.name} className={clsx('border-t border-white/[0.06]', r.us && 'bg-accent/[0.05]')}>
                    <th scope="row" className={clsx('px-5 py-4 font-medium', r.us ? 'text-white' : 'text-white/75')}>
                      {r.us ? (
                        <span className="inline-flex items-baseline gap-1">
                          forke<span className="-ml-1 text-accent">*</span> mail
                        </span>
                      ) : (
                        r.name
                      )}
                    </th>
                    {COLS.map((c) => (
                      <td key={c.key} className={clsx('px-5 py-4 tabular-nums', c.num && 'text-right', r.us ? 'font-medium text-white' : 'text-white/55')}>
                        {r[c.key] as string}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
        <p className="mt-4 max-w-[860px] text-[12.5px] leading-5 text-white/35">
          Each platform&rsquo;s cheapest way to send that many emails a month, using list prices from its public pricing page
          (November 2026). Forke Mail figures are plan prices: Indie at 20k, Team (60k included) at 50k, Business at 200k.
          Mailgun and Postmark have no plan at some sizes, so their price adds extra emails to a smaller plan. SendGrid only
          publishes starting prices. Prices change; check each provider before deciding.
        </p>
      </div>
    </Section>
  )
}
