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
import { GeistMono } from 'geist/font/mono'
import { HeroNav } from '@/components/landing/Navbar'
import { BlurWords, GhostButton, Painting, useInView } from '@/components/landing/primitives'
import GradientASCII from '@/components/landing/GradientASCII'
import HeroFrame from '@/components/landing/HeroFrame'
import MailVideo from '@/components/landing/MailVideo'
import { DOCS_URL, EARLY_ACCESS_URL, PrimaryLink } from './shared'

const EMBER = ['#0d0503', '#3a1404', '#a03a02', '#FF7A00', '#FFA347', '#FFD9A8']

export default function MailHero() {
  const [ref, inView] = useInView<HTMLDivElement>(0.1)
  return (
    <div>
      <HeroFrame>
        <GradientASCII
          className="!absolute inset-0 -z-10"
          colors={EMBER}
          shape="horizon"
          flipY
          characters=" .:-=+*x#%@"
          cellSize={15}
          density={0.8}
          glyphOpacity={0.85}
          glow={0.4}
          flicker={0.2}
          softness={0.75}
          scale={1}
          flow={0.5}
          speed={0.8}
          gradientOpacity={0.8}
          grain={0.07}
          scrambleRadius={0.09}
          clickEffect="wave"
          fontFamily={GeistMono.style.fontFamily}
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[50%] bg-gradient-to-b from-[#0b0604]/85 to-transparent" />

        <HeroNav />

        <header className="relative px-6 pb-12 pt-14 text-center sm:pb-14 sm:pt-20">
          <a
            href={EARLY_ACCESS_URL}
            className="animate-fade-up group mx-auto mb-7 inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-black/30 py-1 pl-1 pr-3 text-[12.5px] text-white/70 backdrop-blur-md transition-colors hover:border-accent/40 hover:text-white"
          >
            <span className="rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-accent-text">Early access</span>
            forke<span className="-ml-1.5 text-accent">*</span> mail is opening up
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </a>

          <h1 className="mx-auto max-w-[900px] text-[40px] font-medium leading-[1.04] tracking-[-0.035em] sm:text-[64px]">
            <BlurWords text="Email for developers." className="block text-white" />
            <BlurWords text="Every email, one simple plan." className="block text-white/45" delay={220} />
          </h1>

          <p className="animate-fade-up mx-auto mt-6 max-w-[600px] text-[16px] leading-7 text-white/60 sm:text-[17px]" style={{ animationDelay: '420ms' }}>
            Receipts, sign-in codes and newsletters from one API. Transactional email always skips the queue, broadcasts
            share the same allowance, and your AI agents can run it for you.
          </p>

          <div className="animate-fade-up mt-9 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: '520ms' }}>
            <PrimaryLink href={EARLY_ACCESS_URL}>Request early access</PrimaryLink>
            <GhostButton href={DOCS_URL}>
              Read the docs
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </GhostButton>
          </div>

          <p className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] text-white/45" style={{ animationDelay: '600ms' }}>
            <span>3,000 emails a month free</span>
            <span aria-hidden className="text-white/20">·</span>
            <span>No card needed</span>
            <span aria-hidden className="text-white/20">·</span>
            <span>API, SMTP, CLI and MCP</span>
          </p>
        </header>

        <div ref={ref} className="relative mx-auto w-full max-w-[1080px] px-4 pb-10 sm:px-8 sm:pb-14">
          <Painting src="/paintings/ember-shore.webp" position="center 35%" className="rounded-[22px] border border-white/[0.08] p-3 sm:p-6">
            <div className="float-layer overflow-hidden rounded-[14px] border border-white/[0.1] bg-[#151414] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]">
              <div className="flex h-9 items-center gap-2 border-b border-white/[0.07] bg-[#1a1919] px-3.5">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="mx-auto rounded-md bg-white/[0.04] px-3 py-0.5 font-mono text-[11px] text-white/40">mail.forke.space</span>
              </div>
              <div className="relative aspect-[16/10] w-full">
                <MailVideo active={inView} />
              </div>
            </div>
          </Painting>
        </div>
      </HeroFrame>
    </div>
  )
}
