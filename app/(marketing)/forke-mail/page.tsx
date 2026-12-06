/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import type { Metadata } from 'next'
import { StickyNav } from '@/components/landing/Navbar'
import Footer from '@/components/landing/Footer'
import { Rails, RailsDecor } from '@/components/landing/primitives'
import MailHero from '@/components/mail-landing/MailHero'
import Quickstart from '@/components/mail-landing/Quickstart'
import Features from '@/components/mail-landing/Features'
import Agents from '@/components/mail-landing/Agents'
import Pricing from '@/components/mail-landing/Pricing'
import Compare from '@/components/mail-landing/Compare'
import MailFAQ from '@/components/mail-landing/MailFAQ'
import MailCTA from '@/components/mail-landing/MailCTA'

export const metadata: Metadata = {
  title: 'Forke Mail: email API for developers',
  description:
    'Transactional email and broadcasts on one plan. 3,000 emails a month free, Indie from $7 (₹700), with an API, SMTP, CLI and an MCP server for AI agents.',
  alternates: { canonical: 'https://www.forke.space/forke-mail' },
  openGraph: {
    title: 'Forke Mail: email API for developers',
    description: 'Transactional email and broadcasts on one plan. 3,000 emails a month free.',
    url: 'https://www.forke.space/forke-mail',
    siteName: 'Forke',
    type: 'website',
  },
}

export default function MailLanding() {
  return (
    <>
      <StickyNav />
      <MailHero />
      <main>
        <div className="relative isolate pb-10 pt-4 sm:pb-14 sm:pt-6">
          <RailsDecor />
          <Rails>
            <Quickstart />
            <Features />
            <Agents />
            <Pricing />
            <Compare />
            <MailFAQ divider={false} />
          </Rails>
        </div>
        <MailCTA />
      </main>
      <Footer />
    </>
  )
}
