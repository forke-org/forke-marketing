/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import type { ReactNode } from 'react'
import clsx from 'clsx'
import { ChevronRight } from 'lucide-react'
import { BlurWords } from '@/components/landing/primitives'

export const EARLY_ACCESS_URL = 'https://mail.forke.space/login/?access=1'
export const DOCS_URL = '/docs/forke-mail'

/** The main site's primary accent button, as a plain link (Forke Mail lives on another host). */
export function PrimaryLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={href}
      className={clsx(
        'group inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[10px] border border-transparent bg-accent px-4 text-[15px] font-medium leading-none text-[#1a0a00] shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_8px_24px_-8px_rgba(255,122,0,0.55)] transition-colors hover:bg-accent-hover',
        className,
      )}
    >
      {children}
      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </a>
  )
}

/** Two-line section heading in the landing page's style: bright lead, muted follow-up. */
export function SectionHeading({ lead, muted, id, className }: { lead: string; muted?: string; id?: string; className?: string }) {
  return (
    <h2 id={id} className={clsx('scroll-mt-24 text-[32px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[44px]', className)}>
      <BlurWords text={lead} className="block text-ink" />
      {muted ? <BlurWords text={muted} className="block text-white/40" delay={150} /> : null}
    </h2>
  )
}

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-accent-text">{children}</p>
}
