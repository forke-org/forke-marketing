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

import { useEffect, useRef, useState } from 'react'
import { AlignLeft } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { TocEntry } from '@/lib/docs/markdown'

const OFFSET = 140 // the heading counts as reached once it passes this far below the top (under the header)

/**
 * "On this page" with one marker that follows the scroll continuously: between two headings it slides in
 * proportion to how far you've read from one to the next, updated every animation frame.
 */
export function Toc({ items }: { items: TocEntry[] }) {
  const [active, setActive] = useState(items[0]?.id ?? '')
  const list = useRef<HTMLUListElement>(null)
  const marker = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const heads = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[]
    const links = Array.from(list.current?.querySelectorAll<HTMLAnchorElement>('a[data-toc]') ?? [])
    if (!heads.length || links.length !== heads.length) return
    let frame = 0
    let last = ''
    const update = () => {
      frame = 0
      const tops = heads.map((h) => h.getBoundingClientRect().top + window.scrollY)
      const y = window.scrollY + OFFSET
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      let i = 0
      while (i < tops.length - 1 && tops[i + 1] <= y) i++
      // fraction of the way from heading i to heading i + 1
      let f = i < tops.length - 1 && y > tops[i] ? (y - tops[i]) / (tops[i + 1] - tops[i]) : 0
      if (atEnd) {
        i = tops.length - 1
        f = 0
      }
      f = Math.min(1, Math.max(0, f))
      const a = links[i]
      const b = links[Math.min(i + 1, links.length - 1)]
      const top = a.offsetTop + (b.offsetTop - a.offsetTop) * f
      const height = a.offsetHeight + (b.offsetHeight - a.offsetHeight) * f
      if (marker.current) {
        marker.current.style.transform = `translateY(${top}px)`
        marker.current.style.height = `${height}px`
        marker.current.style.opacity = '1'
      }
      const id = items[f > 0.5 && i < items.length - 1 ? i + 1 : i].id
      if (id !== last) {
        last = id
        setActive(id)
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [items])

  if (!items.length) return null
  return (
    <nav aria-label="On this page">
      <p className="mb-3 flex items-center gap-2 text-[12px] font-medium text-white/45">
        <AlignLeft className="h-3.5 w-3.5" /> On this page
      </p>
      <ul ref={list} className="relative space-y-0.5 border-l border-white/[0.06]">
        <span
          ref={marker}
          aria-hidden
          className="pointer-events-none absolute -left-px top-0 w-px rounded-full bg-accent opacity-0 will-change-transform"
          style={{ transition: 'opacity 200ms' }}
        />
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              data-toc
              aria-current={active === i.id ? 'location' : undefined}
              className={cn(
                'block py-1 text-[12.5px] leading-snug transition-colors duration-200',
                i.depth === 3 ? 'pl-6' : 'pl-3.5',
                active === i.id ? 'text-white' : 'text-white/40 hover:text-white/75',
              )}
            >
              {i.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
