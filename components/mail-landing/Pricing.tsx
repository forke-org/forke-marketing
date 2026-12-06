/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

'use client'

import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { Reveal, Section, cn } from '@/components/landing/primitives'
import { EARLY_ACCESS_URL, Kicker, PrimaryLink, SectionHeading } from './shared'

type Currency = 'USD' | 'INR'
type Cycle = 'monthly' | 'yearly'

type Plan = {
  name: string
  blurb: string
  usd: [number, number]
  inr: [number, number]
  emails: string
  features: string[]
  popular?: boolean
}

const PLANS: Plan[] = [
  {
    name: 'Hobby',
    blurb: 'For side projects and trying things out.',
    usd: [0, 0],
    inr: [0, 0],
    emails: '3,000 emails / month',
    features: ['100 emails a day', '1,000 contacts', '3 sending domains', '1 webhook endpoint', '30-day data retention', '1 team seat'],
  },
  {
    name: 'Indie',
    blurb: 'For a product with its first real users.',
    usd: [7, 70],
    inr: [700, 7000],
    emails: '20,000 emails / month',
    features: ['No daily limit', '5,000 contacts', '5 sending domains', '3 webhook endpoints', '30-day data retention', '2 team seats'],
  },
  {
    name: 'Team',
    blurb: 'For growing products and small teams.',
    usd: [15, 150],
    inr: [1500, 15000],
    emails: '60,000 emails / month',
    features: ['No daily limit', '15,000 contacts', '20 sending domains', '10 webhook endpoints', '60-day data retention', '5 team seats'],
    popular: true,
  },
  {
    name: 'Business',
    blurb: 'For high volume and serious deliverability.',
    usd: [75, 750],
    inr: [7500, 75000],
    emails: '200,000 emails / month',
    features: ['No daily limit', '75,000 contacts', '1,000 sending domains', '20 webhook endpoints', '90-day data retention', 'Dedicated IP add-on'],
  },
]

function money(currency: Currency, amount: number) {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

function Toggle<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-[10px] border border-white/[0.08] bg-white/[0.02] p-1">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={cn(
            'h-8 rounded-[7px] px-3 text-[13px] transition-colors',
            value === v ? 'bg-white/[0.08] text-white' : 'text-white/50 hover:text-white/80',
          )}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

export default function Pricing() {
  const [cycle, setCycle] = useState<Cycle>('monthly')
  const [currency, setCurrency] = useState<Currency>('USD')
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') setCurrency('INR')
    } catch {}
  }, [])
  const yearly = cycle === 'yearly'

  return (
    <Section id="pricing">
      <div className="px-6 pb-16 pt-20 sm:px-12 sm:pb-20 sm:pt-28">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[600px]">
            <Kicker>Pricing</Kicker>
            <SectionHeading lead="Start free." muted="Pay less as you grow." />
            <p className="mt-6 text-[16px] leading-7 text-white/50">
              Transactional email and broadcasts share one allowance on every plan. Yearly billing gives you two months free.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Toggle label="Billing cycle" value={cycle} onChange={setCycle} options={[['monthly', 'Monthly'], ['yearly', 'Yearly · 2 months free']]} />
            <Toggle label="Currency" value={currency} onChange={setCurrency} options={[['USD', 'USD'], ['INR', 'India ₹']]} />
          </div>
        </div>

        <div className="mt-12 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((p, i) => {
            const price = (currency === 'USD' ? p.usd : p.inr)[yearly ? 1 : 0]
            const free = price === 0
            return (
              <Reveal key={p.name} delay={i * 70}>
                <div
                  className={cn(
                    'relative flex h-full flex-col rounded-2xl border p-6',
                    p.popular ? 'border-accent/40 bg-accent/[0.04] shadow-[0_0_0_1px_rgba(255,122,0,0.08),0_30px_80px_-40px_rgba(255,122,0,0.35)]' : 'border-white/[0.07] bg-white/[0.015]',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-[16px] font-medium text-ink">{p.name}</h3>
                    {p.popular ? (
                      <span className="rounded-full border border-accent/40 bg-accent/[0.12] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent-text">Popular</span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-5 text-white/45">{p.blurb}</p>
                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="text-[38px] font-medium tracking-[-0.03em] text-white tabular-nums">{money(currency, price)}</span>
                    <span className="text-[13px] text-white/40">{free ? 'forever' : yearly ? '/ year' : '/ month'}</span>
                  </div>
                  <p className="mt-1 h-5 text-[12.5px] text-white/35">
                    {free ? 'No card needed' : yearly ? `${money(currency, (currency === 'USD' ? p.usd : p.inr)[0])} a month, billed monthly` : `or ${money(currency, (currency === 'USD' ? p.usd : p.inr)[1])} a year`}
                  </p>
                  <p className="mt-5 border-t border-white/[0.07] pt-5 text-[15px] font-medium text-ink">{p.emails}</p>
                  <ul className="mt-4 flex-1 space-y-2.5">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-[14px] text-white/60">
                        <Check className="mt-[3px] h-3.5 w-3.5 shrink-0 text-accent" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {p.popular ? (
                    <PrimaryLink href={EARLY_ACCESS_URL} className="mt-7 w-full justify-center">
                      Get started
                    </PrimaryLink>
                  ) : (
                    <a
                      href={EARLY_ACCESS_URL}
                      className="mt-7 inline-flex h-10 w-full items-center justify-center rounded-[10px] border border-white/15 bg-white/[0.05] text-[15px] leading-none text-white/85 transition-colors hover:bg-white/10"
                    >
                      {free ? 'Start free' : 'Get started'}
                    </a>
                  )}
                </div>
              </Reveal>
            )
          })}
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-dashed border-white/[0.1] p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-[15px] font-medium text-ink">Enterprise</p>
              <p className="mt-1 text-[14px] text-white/50">Custom volume, dedicated IPs, custom retention and a tailored agreement.</p>
            </div>
            <a href="mailto:support@forke.space" className="text-[14px] text-accent-text hover:underline">
              Talk to us
            </a>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.015] p-6 text-[13.5px] leading-6 text-white/50">
            <p>
              <span className="text-ink">Need a few more this month?</span> Paid plans can top up by up to 20% of their allowance at{' '}
              {currency === 'USD' ? '$0.70' : '₹70'} per 1,000 emails, paid upfront.
            </p>
            <p className="mt-2">
              Dedicated IP on Business: {currency === 'USD' ? '$30' : '₹3,000'} a month.
            </p>
          </div>
        </div>
        <p className="mt-5 text-[12.5px] text-white/35">
          {currency === 'INR'
            ? 'Billed in INR by card or UPI through Razorpay. Cancel anytime; your plan runs to the end of the paid period.'
            : 'USD billing for customers outside India is opening soon. Cancel anytime; your plan runs to the end of the paid period.'}{' '}
          See the <a href="/terms" className="underline decoration-white/20 hover:text-white/60">terms</a> and{' '}
          <a href="/refund" className="underline decoration-white/20 hover:text-white/60">refund policy</a>.
        </p>
      </div>
    </Section>
  )
}
