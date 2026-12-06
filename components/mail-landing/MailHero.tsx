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

import { ArrowRight } from 'lucide-react'
import { HeroNav } from '@/components/landing/Navbar'
import { BlurWords, GhostButton } from '@/components/landing/primitives'
import { DOCS_URL, EARLY_ACCESS_URL, PrimaryLink } from './shared'
import HeroStream from './HeroStream'

export default function MailHero() {
  return (
    // data-hero-frame: the sticky navbar takes over once this scrolls out of view
    <div data-hero-frame className="relative isolate overflow-hidden">
      {/* backdrop: fine grid fading out from the 3D piece, plus a warm glow behind it */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.55] [background-image:linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_68%_32%,black,transparent_75%)]"
      />
      <div aria-hidden className="pointer-events-none absolute right-[-10%] top-[-12%] -z-10 h-[720px] w-[820px] rounded-full bg-[radial-gradient(closest-side,rgba(255,122,0,0.16),transparent)] blur-2xl" />
      <div aria-hidden className="pointer-events-none absolute left-[-15%] top-[30%] -z-10 h-[520px] w-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(160,58,2,0.12),transparent)] blur-2xl" />

      <HeroNav />

      <div className="mx-auto grid w-full max-w-[1240px] items-center gap-6 px-6 pt-8 sm:px-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:pt-4">
        <header className="relative z-10 pt-6 text-center lg:pb-10 lg:text-left">
          <a
            href={EARLY_ACCESS_URL}
            className="animate-fade-up group mb-7 inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-black/30 py-1 pl-1 pr-3 text-[12.5px] text-white/70 backdrop-blur-md transition-colors hover:border-accent/40 hover:text-white"
          >
            <span className="rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-accent-text">Early access</span>
            forke<span className="-ml-1.5 text-accent">*</span> mail is opening up
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </a>

          <h1 className="text-[44px] font-medium leading-[1.02] tracking-[-0.04em] sm:text-[64px] lg:text-[72px]">
            <BlurWords text="Send email" className="block text-white" />
            <BlurWords text="like you ship code." className="block bg-gradient-to-r from-[#FFD9A8] via-[#FFA347] to-[#FF7A00] bg-clip-text text-transparent" delay={180} />
          </h1>

          <p className="animate-fade-up mx-auto mt-6 max-w-[520px] text-[16px] leading-7 text-white/60 sm:text-[17px] lg:mx-0" style={{ animationDelay: '380ms' }}>
            One API for receipts, sign-in codes and newsletters. Transactional email always skips the queue, broadcasts
            share the same allowance, and your AI agents can run all of it for you.
          </p>

          <div className="animate-fade-up mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start" style={{ animationDelay: '480ms' }}>
            <PrimaryLink href={EARLY_ACCESS_URL}>Request early access</PrimaryLink>
            <GhostButton href={DOCS_URL}>
              Read the docs
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </GhostButton>
          </div>

          <dl className="animate-fade-up mx-auto mt-10 grid max-w-[520px] grid-cols-3 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.06] text-left lg:mx-0" style={{ animationDelay: '580ms' }}>
            {[
              ['3,000', 'emails a month free'],
              ['$0.70', 'per extra 1,000'],
              ['4 ways', 'API, SMTP, CLI, MCP'],
            ].map(([k, v]) => (
              <div key={k} className="bg-[#151414]/90 px-4 py-3">
                <dt className="text-[17px] font-medium tracking-[-0.01em] text-white">{k}</dt>
                <dd className="mt-0.5 text-[12px] text-white/45">{v}</dd>
              </div>
            ))}
          </dl>
        </header>

        {/* Rendered in Blender: an obsidian envelope that opens, with mail orbiting it. */}
        <div className="relative mx-auto aspect-[6/5] w-full max-w-[620px] lg:max-w-none">
          <video
            className="absolute inset-0 h-full w-full object-cover [mask-image:radial-gradient(ellipse_62%_62%_at_50%_50%,black_55%,transparent_100%)]"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/forke-mail/hero-poster.webp"
            aria-label="A dark envelope opens and a glowing letter slides out while small envelopes orbit around it"
          >
            <source src="/forke-mail/hero.webm" type="video/webm" />
            <source src="/forke-mail/hero.mp4" type="video/mp4" />
          </video>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[1240px] px-4 pb-16 pt-6 sm:px-10 sm:pb-24">
        <HeroStream />
      </div>
    </div>
  )
}
