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

import clsx from 'clsx'
import { Megaphone, Zap } from 'lucide-react'
import { useLoop, useVisible } from './anim'

/** A made-up workspace's traffic, played back as a live log. Every number here is a demo. */
const MAIL: { to: string; subject: string; kind: 'tx' | 'bc' }[] = [
  { to: 'ada@lovelace.dev', subject: 'Your sign-in code is 482 913', kind: 'tx' },
  { to: 'grace@hopper.io', subject: 'Launch week: day 3', kind: 'bc' },
  { to: 'linus@kernel.org', subject: 'Receipt #10421 for $15.00', kind: 'tx' },
  { to: 'margaret@apollo.space', subject: 'Launch week: day 3', kind: 'bc' },
  { to: 'alan@turing.uk', subject: 'Reset your password', kind: 'tx' },
  { to: 'katherine@nasa.gov', subject: 'Launch week: day 3', kind: 'bc' },
  { to: 'dennis@bell.labs', subject: 'Your invoice is ready', kind: 'tx' },
  { to: 'barbara@liskov.mit', subject: 'Launch week: day 3', kind: 'bc' },
  { to: 'ken@unix.dev', subject: 'New sign-in from Chrome on macOS', kind: 'tx' },
  { to: 'frances@allen.ibm', subject: 'Launch week: day 3', kind: 'bc' },
  { to: 'john@backus.dev', subject: 'Welcome to Acme, John', kind: 'tx' },
  { to: 'radia@perlman.net', subject: 'Launch week: day 3', kind: 'bc' },
]

const STEP = 1100 // a new email every 1.1 s
const ROWS = 6
const STAGES = [
  { at: 0, label: 'Queued', cls: 'bg-white/[0.06] text-white/55' },
  { at: 700, label: 'Sent', cls: 'bg-sky-400/10 text-sky-300' },
  { at: 1700, label: 'Delivered', cls: 'bg-emerald-400/10 text-emerald-300' },
  { at: 3600, label: 'Opened', cls: 'bg-accent/15 text-accent-text' },
]

function stage(age: number, k: number) {
  // not everyone opens: every third email stays at Delivered
  const list = k % 3 === 2 ? STAGES.slice(0, 3) : STAGES
  let s = list[0]
  for (const x of list) if (age >= x.at) s = x
  return s
}

const BROADCAST_TOTAL = 12840
const BROADCAST_MS = 42000

export default function HeroStream() {
  const [ref, visible] = useVisible<HTMLDivElement>()
  // one long clock; rows are born every STEP ms along it
  const t = useLoop(60 * 60 * 1000, visible, STEP * 9)
  const newest = Math.floor(t / STEP) + ROWS
  const rows = Array.from({ length: ROWS }, (_, i) => newest - i)

  const bt = t % BROADCAST_MS
  const progress = Math.min(1, bt / (BROADCAST_MS - 6000))
  const sent = Math.round(progress * BROADCAST_TOTAL)
  const today = 18240 + Math.floor(t / STEP) * 7 + Math.round(progress * 40)

  return (
    <div
      ref={ref}
      className="animate-fade-up overflow-hidden rounded-2xl border border-white/[0.09] bg-[#121111]/90 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.02)_inset] backdrop-blur"
      style={{ animationDelay: '700ms' }}
    >
      {/* window bar */}
      <div className="flex h-11 items-center gap-3 border-b border-white/[0.07] px-4">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        <span className="font-mono text-[12px] text-white/60">Live</span>
        <span className="text-white/15">/</span>
        <span className="font-mono text-[12px] text-white/45">acme.dev</span>
        <div className="ml-4 hidden gap-1 sm:flex">
          {['Emails', 'Broadcasts', 'Webhooks'].map((x, i) => (
            <span key={x} className={clsx('rounded-md px-2.5 py-1 text-[12px]', i === 0 ? 'bg-white/[0.07] text-white' : 'text-white/40')}>
              {x}
            </span>
          ))}
        </div>
        <span className="ml-auto font-mono text-[11.5px] tabular-nums text-white/45">
          <span className="text-white/80">{today.toLocaleString('en-US')}</span> sent today
        </span>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* log */}
        <div className="min-w-0">
          <div className="hidden grid-cols-[96px_minmax(0,1.1fr)_minmax(0,1.4fr)_110px_64px] gap-4 border-b border-white/[0.05] px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/30 md:grid">
            <span>Status</span>
            <span>To</span>
            <span>Subject</span>
            <span>Type</span>
            <span className="text-right">When</span>
          </div>
          <ul className="relative h-[264px] overflow-hidden">
            {rows.map((k, i) => {
              const m = MAIL[((k % MAIL.length) + MAIL.length) % MAIL.length]
              const age = t - (k - ROWS) * STEP
              const s = stage(age, k)
              const secs = Math.max(0, Math.floor(age / 1000))
              return (
                <li
                  key={k}
                  className={clsx(
                    'absolute inset-x-0 grid h-11 grid-cols-[86px_minmax(0,1fr)_64px] items-center gap-3 border-b border-white/[0.04] px-4 text-[13px] transition-[transform,opacity] duration-500 ease-out md:grid-cols-[96px_minmax(0,1.1fr)_minmax(0,1.4fr)_110px_64px] md:gap-4',
                    i === 0 && 'animate-feed-in bg-white/[0.025]',
                  )}
                  style={{ transform: `translateY(${i * 44}px)`, opacity: 1 - i * 0.12 }}
                >
                  <span className={clsx('inline-flex w-fit items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] transition-colors duration-300', s.cls)}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {s.label}
                  </span>
                  <span className="truncate font-mono text-[12.5px] text-white/75">{m.to}</span>
                  <span className="hidden truncate text-white/55 md:block">{m.subject}</span>
                  <span className="hidden md:block">
                    {m.kind === 'tx' ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-accent/25 bg-accent/10 px-1.5 py-0.5 text-[11px] text-accent-text">
                        <Zap className="h-3 w-3" /> Priority
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] px-1.5 py-0.5 text-[11px] text-white/45">
                        <Megaphone className="h-3 w-3" /> Broadcast
                      </span>
                    )}
                  </span>
                  <span className="text-right font-mono text-[11.5px] tabular-nums text-white/35">{secs < 1 ? 'now' : `${secs}s ago`}</span>
                </li>
              )
            })}
          </ul>
        </div>

        {/* side panel: a broadcast draining in the background while transactional mail cuts ahead */}
        <aside className="hidden border-l border-white/[0.07] p-5 lg:block">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/35">Broadcast</p>
          <p className="mt-2 text-[14px] text-white">Launch week: day 3</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-gradient-to-r from-[#a03a02] via-accent to-[#FFA347]" style={{ width: `${progress * 100}%` }} />
          </div>
          <div className="mt-2 flex justify-between font-mono text-[11.5px] tabular-nums text-white/45">
            <span>
              <span className="text-white/80">{sent.toLocaleString('en-US')}</span> / {BROADCAST_TOTAL.toLocaleString('en-US')}
            </span>
            <span>{progress >= 1 ? 'Done' : `${Math.round(progress * 100)}%`}</span>
          </div>

          <p className="mt-6 font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/35">Deliveries per second</p>
          <div className="mt-3 flex h-[72px] items-end gap-[3px]">
            {Array.from({ length: 28 }, (_, i) => {
              const x = i + t / 500
              const h = 0.35 + 0.3 * Math.sin(x * 0.7) + 0.2 * Math.sin(x * 1.9 + 1) + 0.12 * Math.sin(x * 3.3)
              return <span key={i} className="flex-1 rounded-sm bg-accent/60" style={{ height: `${Math.max(8, Math.min(100, h * 100))}%`, opacity: 0.35 + (i / 28) * 0.65 }} />
            })}
          </div>

          <div className="mt-6 rounded-lg border border-accent/20 bg-accent/[0.06] p-3 text-[12.5px] leading-5 text-white/65">
            <span className="text-accent-text">Priority lane.</span> Sign-in codes and receipts go out ahead of the broadcast, never behind it.
          </div>
        </aside>
      </div>
    </div>
  )
}
