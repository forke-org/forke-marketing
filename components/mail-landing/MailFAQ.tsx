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

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { BlurWords, Section, cn } from '@/components/landing/primitives'

const QA = [
  {
    q: 'Who can use Forke Mail today?',
    a: 'Forke Mail is in early access. Request access with your email and we send an invite. Every email Forke itself sends already runs on it.',
  },
  {
    q: 'Can I send newsletters on the same plan?',
    a: 'Yes. Transactional email and broadcasts share one monthly allowance on every plan, including Hobby. There is no separate marketing product to buy.',
  },
  {
    q: 'What happens when I reach my limit?',
    a: 'Hobby pauses at 100 emails a day or 3,000 a month and picks up again when the limit resets. Paid plans can top up by up to 20% of their allowance for the month, paid upfront, or move to a bigger plan.',
  },
  {
    q: 'Can my AI agent send email for me?',
    a: 'Yes. Connect Claude, ChatGPT or Cursor through the MCP server at mail.forke.space/mcp, or use the CLI. Everyday work runs on its own; sending real email, launching broadcasts and anything permanent needs your yes in the chat first.',
  },
  {
    q: 'How do I pay?',
    a: 'Through Razorpay. Customers in India pay in INR by card or UPI. USD billing for customers outside India is opening soon. Cancel anytime from Billing and your plan runs to the end of the period you paid for.',
  },
  {
    q: 'How do you protect deliverability?',
    a: 'Domains are verified with SPF and DKIM, permanent bounces and complaints are suppressed automatically, broadcasts get a spam check before they go out, and new projects warm up over 14 days.',
  },
]

export default function MailFAQ({ divider = true }: { divider?: boolean }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <Section id="faq" divider={divider}>
      <div className="grid gap-10 px-6 pb-12 pt-20 sm:px-12 sm:pb-16 sm:pt-28 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-[34px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[44px]">
            <BlurWords text="Questions," className="block text-ink" />
            <BlurWords text="answered." className="block text-white/40" delay={150} />
          </h2>
          <p className="mt-5 max-w-[320px] text-[15px] leading-6 text-white/45">
            Anything else? Write to <a href="mailto:support@forke.space" className="text-accent-text hover:underline">support@forke.space</a>.
          </p>
        </div>
        <div>
          {QA.map((item, i) => {
            const isOpen = open === i
            return (
              <div key={item.q} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left text-[16px] text-ink/90 transition-colors hover:text-white"
                >
                  {item.q}
                  <Plus className={cn('h-4 w-4 shrink-0 text-white/45 transition-transform duration-300', isOpen && 'rotate-45 text-accent')} />
                </button>
                <div
                  className="grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ gridTemplateRows: isOpen ? '1fr' : '0fr', opacity: isOpen ? 1 : 0 }}
                >
                  <p className="overflow-hidden pr-10 text-[15px] leading-7 text-white/50">
                    <span className="block pb-5">{item.a}</span>
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Section>
  )
}
