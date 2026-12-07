/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import { ArrowRight } from 'lucide-react'
import { HeroNav } from '@/components/landing/Navbar'
import HeroFrame from '@/components/landing/HeroFrame'
import { BlurWords, GhostButton } from '@/components/landing/primitives'
import { DOCS_URL, EARLY_ACCESS_URL, PrimaryLink } from './shared'
import HeroFilm from './HeroFilm'

/**
 * The Forke Mail hero, in the main site's frame: it tucks into a rounded card on scroll, and the product rises
 * out of its bottom edge. The piece on the right is the wordmark's asterisk, rendered in Blender as dark glass
 * with a warm core, turning a sixth of a circle per loop.
 */
// the render's square edges fade into the page
const FADE = 'radial-gradient(circle at 50% 50%, black 55%, transparent 72%)'

export default function MailHero() {
  return (
    <div>
      <HeroFrame>
        {/* a quiet backdrop: a fine grid fading out around the asterisk, and one warm light behind it */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_60%_55%_at_70%_38%,black,transparent_78%)]"
        />
        <div aria-hidden className="pointer-events-none absolute right-[2%] top-[6%] -z-10 h-[640px] w-[720px] rounded-full bg-[radial-gradient(closest-side,rgba(255,122,0,0.14),transparent)] blur-3xl" />

        <HeroNav />

        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-4 px-6 pt-10 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:pt-6">
          <header className="relative z-10 text-center lg:text-left">
            <p className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.03] py-1 pl-1 pr-3 text-[12.5px] text-white/65">
              <span className="rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-accent-text">Forke Mail</span>
              Email API, SMTP, CLI and MCP
            </p>

            <h1 className="text-[42px] font-medium leading-[1.03] tracking-[-0.04em] sm:text-[60px] lg:text-[68px]">
              <BlurWords text="Email for developers," className="block text-white" />
              <BlurWords text="and the agents they build with." className="block text-white/45" delay={200} />
            </h1>

            <p className="animate-fade-up mx-auto mt-6 max-w-[540px] text-[16px] leading-7 text-white/60 sm:text-[17px] lg:mx-0" style={{ animationDelay: '380ms' }}>
              Receipts, sign-in codes and newsletters from one API. Connect Claude, ChatGPT or Cursor and they can send,
              track and fix your email too, asking you before anything real goes out.
            </p>

            <div className="animate-fade-up mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start" style={{ animationDelay: '480ms' }}>
              <PrimaryLink href={EARLY_ACCESS_URL}>Request early access</PrimaryLink>
              <GhostButton href={DOCS_URL}>
                Read the docs
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </GhostButton>
            </div>

            <p className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] text-white/45 lg:justify-start" style={{ animationDelay: '580ms' }}>
              <span>3,000 emails a month free</span>
              <span className="text-white/20">·</span>
              <span>Indie from $7 (₹700)</span>
              <span className="text-white/20">·</span>
              <span>Test keys never deliver</span>
            </p>
          </header>

          <div className="relative mx-auto aspect-square w-full max-w-[460px] lg:max-w-[560px]">
            <video
              className="absolute inset-0 h-full w-full object-contain"
              style={{ mixBlendMode: 'lighten', maskImage: FADE, WebkitMaskImage: FADE }}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster="/forke-mail/asterisk-poster.webp"
              aria-hidden
            >
              <source src="/forke-mail/asterisk.webm" type="video/webm" />
              <source src="/forke-mail/asterisk.mp4" type="video/mp4" />
            </video>
          </div>
        </div>

        {/* the dashboard rises out of the frame's bottom edge, like the main page's app preview */}
        <div aria-hidden inert className="animate-fade-up pointer-events-none relative mx-auto mt-6 max-w-[1120px] select-none px-4 [clip-path:inset(-200px_-200px_0_-200px)] sm:px-10" style={{ animationDelay: '700ms' }}>
          <HeroFilm />
        </div>
      </HeroFrame>
    </div>
  )
}
