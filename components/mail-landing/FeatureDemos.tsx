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

/**
 * Small looping product demos for the feature cards. Each one is plain markup driven by a clock,
 * so it reads like a screen recording but stays sharp, light and accessible. All data is made up.
 */

import clsx from 'clsx'
import { Check, Loader2, MousePointer2, Zap } from 'lucide-react'
import { ramp, typed, useLoop, useVisible, windowed } from './anim'

function useDemo(length: number, still?: number) {
  const [ref, visible] = useVisible<HTMLDivElement>()
  const t = useLoop(length, visible, still)
  return [ref, t] as const
}

const frame = 'relative h-[200px] overflow-hidden border-b border-white/[0.06] bg-[#121111]'
const mono = 'font-mono text-[11.5px]'

/* ---------------------------------------------------------------- priority lane */
export function PriorityDemo() {
  const [ref, t] = useDemo(3600, 1500)
  const dots = 14
  return (
    <div ref={ref} className={frame} role="img" aria-label="A sign-in code overtakes a queue of broadcast emails">
      <div className="absolute inset-x-6 top-8 flex items-center gap-3">
        <span className={clsx(mono, 'w-24 shrink-0 text-white/35')}>Broadcast</span>
        <div className="relative h-8 flex-1 overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.02]">
          {Array.from({ length: dots }, (_, i) => {
            const x = ((i / dots + t / 36000) % 1) * 100
            return <span key={i} className="absolute top-1/2 h-2.5 w-5 -translate-y-1/2 rounded-[3px] bg-white/15" style={{ left: `${x}%` }} />
          })}
        </div>
      </div>
      <div className="absolute inset-x-6 top-[88px] flex items-center gap-3">
        <span className={clsx(mono, 'w-24 shrink-0 text-accent-text')}>Transactional</span>
        <div className="relative h-8 flex-1 overflow-hidden rounded-lg border border-accent/25 bg-accent/[0.04]">
          {[0, 1800].map((off) => {
            const p = ramp(t, 300 + off, 1300 + off)
            return (
              <span
                key={off}
                className="absolute top-1/2 inline-flex -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-[#1a0a00] shadow-[0_0_24px_rgba(255,122,0,0.6)]"
                style={{ left: `calc(${p * 100}% - ${p * 96}px)`, opacity: p > 0 && p < 1 ? 1 : p === 0 ? 0 : 0.0 }}
              >
                <Zap className="h-3 w-3" /> {off ? 'Receipt' : 'Sign-in code'}
              </span>
            )
          })}
        </div>
      </div>
      <div className="absolute inset-x-6 bottom-5 flex items-center justify-between text-[12px] text-white/40">
        <span>Queue: {(12840 - Math.floor(t / 10)).toLocaleString('en-US')} waiting</span>
        <span className="inline-flex items-center gap-1.5 text-emerald-300/80">
          <Check className="h-3.5 w-3.5" /> Priority mail never waits
        </span>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- broadcast composer */
export function BroadcastDemo() {
  const [ref, t] = useDemo(7000, 6000)
  const click = windowed(t, 1500, 1900, 80)
  const sending = ramp(t, 1900, 5200)
  const done = t > 5200
  const n = Math.round(sending * 1284)
  // the cursor glides to the button, clicks, then drifts away
  const cx = 30 + ramp(t, 400, 1400) * 52 + ramp(t, 2200, 3000) * 8
  const cy = 78 - ramp(t, 400, 1400) * 6 + ramp(t, 2200, 3000) * 10
  return (
    <div ref={ref} className={frame} role="img" aria-label="A broadcast to 1,284 contacts is sent and delivered">
      <div className="absolute inset-x-6 top-5 rounded-xl border border-white/[0.08] bg-[#171616] p-4">
        <div className="flex items-center gap-2 text-[12px] text-white/45">
          <span>To</span>
          <span className="rounded-md border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 text-white/75">Tag: beta</span>
          <span>· 1,284 contacts</span>
          <span
            className={clsx(
              'ml-auto rounded-md px-3 py-1 text-[12px] font-medium transition-all duration-150',
              done ? 'bg-emerald-400/15 text-emerald-300' : sending > 0 ? 'bg-white/[0.06] text-white/60' : 'bg-accent text-[#1a0a00]',
            )}
            style={{ transform: `scale(${1 - click * 0.06})` }}
          >
            {done ? 'Sent' : sending > 0 ? 'Sending…' : 'Send broadcast'}
          </span>
        </div>
        <p className="mt-3 text-[14px] text-white">We&apos;re live: Launch week starts today</p>
        <p className="mt-1 truncate text-[12.5px] text-white/40">Hi {'{{first_name}}'}, five days, five new things. Here&apos;s day one…</p>
      </div>
      <div className="absolute inset-x-6 bottom-6">
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div className="h-full rounded-full bg-gradient-to-r from-[#a03a02] via-accent to-[#FFA347]" style={{ width: `${sending * 100}%` }} />
        </div>
        <div className="mt-2 flex justify-between font-mono text-[11.5px] tabular-nums text-white/45">
          <span>
            <span className="text-white/80">{n.toLocaleString('en-US')}</span> delivered
          </span>
          <span>{done ? <span className="text-emerald-300">Done</span> : `${Math.round(sending * 100)}%`}</span>
        </div>
      </div>
      <MousePointer2
        className="pointer-events-none absolute h-4 w-4 fill-white text-black drop-shadow"
        style={{ left: `${cx}%`, top: `${cy - 50}px`, opacity: 1 - ramp(t, 2600, 3200) + ramp(t, 6600, 7000) }}
      />
    </div>
  )
}

/* ---------------------------------------------------------------- template variables */
export function TemplateDemo() {
  const [ref, t] = useDemo(4000, 3000)
  const fill = windowed(t, 1200, 3600, 300)
  const Var = ({ name, value }: { name: string; value: string }) => (
    <span className="relative inline-grid align-baseline">
      <span className="col-start-1 row-start-1 rounded bg-accent/15 px-1 font-mono text-[12px] text-accent-text transition-opacity" style={{ opacity: 1 - fill }}>
        {`{{${name}}}`}
      </span>
      <span className="col-start-1 row-start-1 rounded bg-emerald-400/10 px-1 text-emerald-200 transition-opacity" style={{ opacity: fill }}>
        {value}
      </span>
    </span>
  )
  return (
    <div ref={ref} className={frame} role="img" aria-label="Template variables fill in with real values">
      <div className="absolute inset-5 rounded-xl border border-white/[0.08] bg-[#171616] p-4 text-[13.5px] leading-7 text-white/70">
        <p className={clsx(mono, 'mb-2 text-white/30')}>sign-in-code.html</p>
        Hi <Var name="first_name" value="Ada" />,
        <br />
        your code is <Var name="code" value="482 913" />.
        <br />
        It expires in <Var name="minutes" value="10" /> minutes.
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- workflow */
export function WorkflowDemo() {
  const [ref, t] = useDemo(5200, 4400)
  const steps = ['user.signed_up', 'Wait 1 day', 'Send: Welcome', 'Send: Tips']
  const at = Math.min(steps.length - 1, Math.floor(t / 1100))
  return (
    <div ref={ref} className={frame} role="img" aria-label="A workflow runs step by step">
      <div className="absolute left-1/2 top-4 flex -translate-x-1/2 flex-col items-center">
        {steps.map((s, i) => (
          <div key={s} className="flex flex-col items-center">
            {i > 0 && (
              <span className="relative h-4 w-px bg-white/10">
                <span className="absolute inset-x-0 top-0 bg-accent transition-all duration-500" style={{ height: i <= at ? '100%' : '0%' }} />
              </span>
            )}
            <span
              className={clsx(
                'rounded-lg border px-3 py-1.5 font-mono text-[11.5px] transition-all duration-300',
                i < at && 'border-white/[0.08] bg-white/[0.03] text-white/50',
                i === at && 'border-accent/50 bg-accent/10 text-accent-text shadow-[0_0_20px_-4px_rgba(255,122,0,0.5)]',
                i > at && 'border-white/[0.05] text-white/25',
              )}
            >
              {i < at ? '✓ ' : ''}
              {s}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- webhooks */
export function WebhookDemo() {
  const [ref, t] = useDemo(5600, 4800)
  const events = ['email.sent', 'email.delivered', 'email.opened', 'email.clicked']
  return (
    <div ref={ref} className={frame} role="img" aria-label="Signed webhook events arrive one after another">
      <div className="absolute inset-4 space-y-1.5">
        <p className={clsx(mono, 'flex items-center justify-between text-white/30')}>
          <span>POST /hooks/forke</span>
          <span>200 OK</span>
        </p>
        {events.map((e, i) => {
          const show = ramp(t, 400 + i * 1000, 700 + i * 1000)
          return (
            <div
              key={e}
              className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-[#171616] px-2.5 py-1.5"
              style={{ opacity: show, transform: `translateY(${(1 - show) * 8}px)` }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className={clsx(mono, 'text-white/80')}>{e}</span>
              <span className={clsx(mono, 'ml-auto inline-flex items-center gap-1 text-emerald-300/80')}>
                <Check className="h-3 w-3" /> signed
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- smtp */
export function SmtpDemo() {
  const [ref, t] = useDemo(6000, 5500)
  const lines: [string, string, number][] = [
    ['C', 'EHLO acme.dev', 200],
    ['S', '250-STARTTLS', 900],
    ['C', 'AUTH PLAIN ••••••••', 1500],
    ['S', '235 Authenticated', 2400],
    ['C', 'DATA', 3000],
    ['S', '250 Queued as fm_8k2q1x', 3700],
  ]
  return (
    <div ref={ref} className={frame} role="img" aria-label="An SMTP session authenticates and queues an email">
      <div className="absolute inset-4 rounded-xl border border-white/[0.08] bg-[#0f0e0e] p-3 font-mono text-[11.5px] leading-[1.75]">
        {lines.map(([who, text, at]) => {
          const s = typed(text, t, at, 38)
          if (!s) return null
          return (
            <p key={text} className={who === 'C' ? 'text-white/75' : 'text-emerald-300/80'}>
              <span className="mr-2 text-white/25">{who === 'C' ? '>' : '<'}</span>
              {s}
            </p>
          )
        })}
        <span className="animate-caret inline-block h-3.5 w-1.5 translate-y-0.5 bg-white/50" />
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- deliverability */
export function DnsDemo() {
  const [ref, t] = useDemo(6400, 5600)
  const recs = [
    ['TXT', 'SPF', 'v=spf1 include:mail.forke.space ~all'],
    ['TXT', 'DKIM', 'fm1._domainkey.acme.dev'],
    ['TXT', 'DMARC', 'v=DMARC1; p=quarantine'],
    ['MX', 'Return path', 'bounces.acme.dev'],
  ]
  return (
    <div ref={ref} className={frame} role="img" aria-label="DNS records for a domain are checked and verified one by one">
      <div className="absolute inset-x-6 top-5 flex items-center justify-between">
        <span className="text-[13px] text-white">acme.dev</span>
        <span
          className={clsx(
            'rounded-full px-2 py-0.5 text-[11px] transition-colors duration-300',
            t > 4400 ? 'bg-emerald-400/10 text-emerald-300' : 'bg-amber-400/10 text-amber-300',
          )}
        >
          {t > 4400 ? 'Verified' : 'Checking records'}
        </span>
      </div>
      <div className="absolute inset-x-6 top-14 space-y-1.5">
        {recs.map(([type, name, value], i) => {
          const ok = t > 1000 + i * 850
          return (
            <div key={name} className="grid grid-cols-[42px_92px_minmax(0,1fr)_20px] items-center gap-2 rounded-md border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5">
              <span className={clsx(mono, 'text-white/35')}>{type}</span>
              <span className="text-[12px] text-white/70">{name}</span>
              <span className={clsx(mono, 'truncate text-white/35')}>{value}</span>
              {ok ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Loader2 className="h-3.5 w-3.5 animate-spin text-white/30" />}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- analytics */
const TX = [18, 22, 20, 27, 25, 31, 29, 34, 33, 38, 36, 42, 40, 46]
const BC = [4, 6, 5, 22, 9, 6, 7, 30, 11, 8, 9, 35, 12, 10]
function path(data: number[], w: number, h: number) {
  const max = 50
  return data.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / (data.length - 1)) * w},${h - (v / max) * h}`).join(' ')
}
export function AnalyticsDemo() {
  const [ref, t] = useDemo(6000, 5000)
  const draw = ramp(t, 200, 2600)
  const ranges = ['1d', '7d', '30d', '90d']
  const r = Math.floor(t / 1500) % ranges.length
  const W = 520
  const H = 96
  return (
    <div ref={ref} className={frame} role="img" aria-label="A chart of transactional and broadcast email draws in">
      <div className="absolute inset-x-6 top-5 flex items-center gap-5">
        <div>
          <p className="text-[11px] text-white/40">Delivered</p>
          <p className="text-[18px] font-medium tabular-nums text-white">{Math.round(draw * 48210).toLocaleString('en-US')}</p>
        </div>
        <div>
          <p className="text-[11px] text-white/40">Open rate</p>
          <p className="text-[18px] font-medium tabular-nums text-white">{(draw * 41.8).toFixed(1)}%</p>
        </div>
        <div className="ml-auto flex gap-1 rounded-lg border border-white/[0.07] p-0.5">
          {ranges.map((x, i) => (
            <span key={x} className={clsx('rounded-md px-2 py-0.5 font-mono text-[11px] transition-colors', i === r ? 'bg-white/[0.08] text-white' : 'text-white/35')}>
              {x}
            </span>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-x-6 bottom-5 h-[96px] w-[calc(100%-48px)] overflow-visible">
        <defs>
          <linearGradient id="fm-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#FF7A00" stopOpacity="0.25" />
            <stop offset="1" stopColor="#FF7A00" stopOpacity="0" />
          </linearGradient>
          <clipPath id="fm-clip">
            <rect x="0" y="-10" height={H + 20} width={W * draw} />
          </clipPath>
        </defs>
        <g clipPath="url(#fm-clip)">
          <path d={`${path(TX, W, H)} L${W},${H} L0,${H} Z`} fill="url(#fm-area)" />
          <path d={path(TX, W, H)} fill="none" stroke="#FF7A00" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path d={path(BC, W, H)} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <div className="absolute bottom-[112px] right-6 flex gap-3 text-[11px] text-white/40">
        <span className="inline-flex items-center gap-1"><span className="h-0.5 w-3 bg-accent" /> Transactional</span>
        <span className="inline-flex items-center gap-1"><span className="h-0.5 w-3 bg-white/40" /> Broadcasts</span>
      </div>
    </div>
  )
}
