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

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { useLoop, MiniCursor, LOOP_EASE } from '@/components/landing/loops'

/**
 * Shared pieces for the docs demos: short, looping "screen recordings" of the real product, drawn in HTML so they
 * stay sharp, light and accessible. Each demo is a timeline of 100 ms ticks that only plays while on screen.
 */

export { MiniCursor, LOOP_EASE }

export function useTimeline(ticks: number) {
  return useLoop<HTMLDivElement>(ticks, 100, { threshold: 0.4 })
}

/** Typed text: `from` is the tick typing starts, `cps` characters per tick. */
export function typed(text: string, t: number, from: number, cps = 2) {
  if (t < from) return ''
  return text.slice(0, Math.min(text.length, Math.floor((t - from) * cps)))
}
export const typingDone = (text: string, from: number, cps = 2) => from + Math.ceil(text.length / cps)

export const show = (on: boolean, cls = '') => cn('transition-all duration-500 ease-out', on ? 'opacity-100 translate-y-0' : 'pointer-events-none translate-y-1.5 opacity-0', cls)

/**
 * A fixed-size stage scaled to fit its column, so the demo looks identical on every screen width,
 * like a video. Width and height are the design pixels.
 */
export function Stage({ w, h, children, className, label }: { w: number; h: number; children: ReactNode; className?: string; label: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setScale(Math.min(1, el.clientWidth / w))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w])
  return (
    <div ref={box} role="img" aria-label={label} className={cn('docs relative w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[radial-gradient(120%_120%_at_50%_0%,#1f1b18_0%,#121111_55%,#0e0d0d_100%)]', className)} style={{ height: h * scale + 2 }}>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:14px_14px]" />
      <div className="absolute top-0 left-1/2 origin-top" style={{ width: w, height: h, transform: `translateX(-50%) scale(${scale})` }}>
        {children}
      </div>
      <span className="pointer-events-none absolute right-3 bottom-2.5 z-40 flex items-center gap-1 font-mono text-[9.5px] tracking-[0.12em] text-white/25 uppercase">
        <RotateCcw className="h-2.5 w-2.5" /> Loop
      </span>
    </div>
  )
}

/**
 * The panel a demo plays in: just the product's own surface, no browser bar or window buttons, so the eye
 * goes to what matters. title and url are kept for screen readers only.
 */
export function Window({ title, url, children, className, style, dark }: { title?: string; url?: string; children: ReactNode; className?: string; style?: React.CSSProperties; dark?: boolean }) {
  return (
    <div aria-label={url ?? title} className={cn('absolute overflow-hidden rounded-xl border border-white/[0.1] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9),0_0_0_1px_rgba(0,0,0,0.4)]', dark ? 'bg-[#0d0c0c]' : 'bg-[#151414]', className)} style={style}>
      {children}
    </div>
  )
}

export function Caret({ on = true }: { on?: boolean }) {
  return <span className={cn('ml-px inline-block h-[1.05em] w-[7px] translate-y-[2px] bg-white/70', on ? 'animate-[docs-blink_1s_steps(1)_infinite]' : 'opacity-0')} />
}

export function Badge({ tone, children }: { tone: 'green' | 'amber' | 'blue' | 'neutral' | 'accent' | 'red'; children: ReactNode }) {
  const tones = {
    green: 'bg-emerald-400/10 text-emerald-300',
    amber: 'bg-amber-400/10 text-amber-200',
    blue: 'bg-sky-400/10 text-sky-300',
    neutral: 'bg-white/[0.06] text-white/50',
    accent: 'bg-accent/15 text-[#ffa347]',
    red: 'bg-red-400/10 text-red-300',
  }
  return (
    <span className={cn('inline-flex h-5 items-center gap-1.5 rounded-[5px] px-1.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-500', tones[tone])}>
      <span className="h-1.5 w-1.5 rounded-[1.5px] bg-current" />
      {children}
    </span>
  )
}

/** Picks the value for the current tick from [startTick, value] pairs. */
export function at<T>(frames: [number, T][], t: number): T {
  let v = frames[0][1]
  for (const [k, x] of frames) if (t >= k) v = x
  return v
}

/**
 * A camera over the stage: eases in to a point and back out, like a zoom in a screen recording.
 * frames are [tick, { x, y, s }] with x and y the focus point in stage pixels and s the zoom.
 */
export type Shot = { x: number; y: number; s: number }
export function Camera({ w, h, frames, t, children }: { w: number; h: number; frames: [number, Shot][]; t: number; children: ReactNode }) {
  const { x, y, s } = at(frames, t)
  // keep the frame filled: never pan past the stage's edges
  const tx = Math.min(0, Math.max(w - w * s, w / 2 - x * s))
  const ty = Math.min(0, Math.max(h - h * s, h / 2 - y * s))
  return (
    <div className="absolute inset-0 origin-top-left will-change-transform" style={{ transform: `translate(${tx}px, ${ty}px) scale(${s})`, transition: 'transform 1100ms cubic-bezier(0.65, 0, 0.35, 1)' }}>
      {children}
    </div>
  )
}

export const WIDE: Shot = { x: 0, y: 0, s: 1 }

/** The Forke Mail dashboard's sidebar, with the page being shown marked. */
export const DASH_NAV: { label: string | null; items: string[] }[] = [
  { label: null, items: ['Overview'] },
  { label: 'Sending', items: ['Broadcasts', 'Transactional', 'Analytics', 'Deliveries', 'Activity'] },
  { label: 'Audience', items: ['Contacts', 'Segments', 'Topics', 'Suppressions'] },
  { label: 'Automation', items: ['Templates', 'Workflows'] },
  { label: 'Configuration', items: ['Domains', 'Webhooks', 'Connectors', 'API keys', 'Settings'] },
]

export function DashSidebar({ active }: { active: string }) {
  return (
    <div className="flex h-full w-[150px] shrink-0 flex-col gap-2.5 border-r border-white/[0.06] bg-[#121111] px-2 pt-3 text-[10.5px]">
      <p className="px-1.5 text-[12.5px] tracking-[-0.03em]">
        <b className="font-semibold text-white">forke<span className="text-accent">*</span></b> <span className="text-white/45">mail</span>
      </p>
      {DASH_NAV.map((g) => (
        <div key={g.label ?? 'top'}>
          {g.label && <p className="mb-0.5 px-1.5 text-[9px] text-white/30">{g.label}</p>}
          {g.items.map((i) => (
            <p key={i} className={cn('rounded-md px-1.5 py-[3px]', i === active ? 'bg-white/[0.07] text-white' : 'text-white/45')}>
              {i}
            </p>
          ))}
        </div>
      ))}
    </div>
  )
}

/** A dashboard button with a press state, sized like the real ones. */
export function Btn({ children, primary, pressed, className }: { children: ReactNode; primary?: boolean; pressed?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center justify-center gap-1.5 rounded-md border px-2.5 text-[11.5px] font-medium whitespace-nowrap transition-transform duration-150',
        primary ? 'border-accent bg-accent text-[#1a0a00]' : 'border-white/[0.1] bg-white/[0.03] text-white/75',
        pressed && 'scale-95',
        className,
      )}
    >
      {children}
    </span>
  )
}
