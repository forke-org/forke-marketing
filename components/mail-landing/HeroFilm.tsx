'use client'

/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'

const MailVideo = dynamic(() => import('@/components/landing/MailVideo'), { ssr: false })

/**
 * The real Forke Mail dashboard, drawn in code and played like a screen recording: sending a test email,
 * its timeline, then verifying a domain. It sits on the hero's bottom edge and plays only while visible.
 */
export default function HeroFilm() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className="relative">
      <div aria-hidden className="absolute -inset-x-10 -top-16 bottom-0 -z-10 bg-[radial-gradient(60%_70%_at_50%_100%,rgba(255,122,0,0.16),transparent_70%)]" />
      <div className="relative aspect-[1440/900] w-full overflow-hidden rounded-t-[18px] border border-b-0 border-white/[0.1] bg-[#151414] shadow-[0_-30px_120px_-40px_rgba(255,122,0,0.35),0_0_0_1px_rgba(0,0,0,0.5)]">
        <MailVideo active={active} />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0b0604] to-transparent" />
      </div>
    </div>
  )
}
