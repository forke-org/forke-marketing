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
import { ArrowUp, Check, Loader2, ShieldCheck, Terminal } from 'lucide-react'
import { Reveal, Section } from '@/components/landing/primitives'
import { ramp, typed, useLoop, useVisible } from './anim'
import { Kicker, SectionHeading } from './shared'

const LEVELS = [
  { tone: 'bg-emerald-400', title: 'Runs on its own', body: 'Reading anything, adding a domain, saving templates and segments, sending with a test key.' },
  { tone: 'bg-accent', title: 'Asks you in the chat first', body: 'Sending real email, launching a broadcast, creating or revoking keys.' },
  { tone: 'bg-red-400', title: "Marked can't be undone", body: 'Deleting things and anything that involves money. It tells you before you answer.' },
]

const ASK = 'Send the launch announcement to everyone tagged beta.'
const TOOLS: [string, string, number][] = [
  ['list_contacts', 'tag: beta → 1,284', 2400],
  ['create_broadcast', 'draft saved', 3200],
  ['check_content', 'spam check passed', 4000],
]

function Tool({ name, note, t, at }: { name: string; note: string; t: number; at: number }) {
  if (t < at) return null
  const done = t > at + 600
  return (
    <div className="animate-feed-in flex items-center gap-2 font-mono text-[11.5px]">
      {done ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Loader2 className="h-3.5 w-3.5 animate-spin text-white/40" />}
      <span className="text-white/70">{name}</span>
      {done && <span className="text-white/35">{note}</span>}
    </div>
  )
}

/** The MCP conversation, played back like a screen recording. */
function AgentChat() {
  const [ref, visible] = useVisible<HTMLDivElement>()
  const t = useLoop(15000, visible, 11500)
  const draft = typed(ASK, t, 200, 34)
  const asked = t > 1900
  const pressed = t > 7000 && t < 7250
  const yes = t > 7300
  const progress = ramp(t, 9400, 13600)
  const fade = 1 - ramp(t, 14400, 15000)
  return (
    <div
      ref={ref}
      className="relative rounded-[22px] bg-gradient-to-b from-accent/40 via-white/[0.06] to-white/[0.02] p-px shadow-[0_40px_120px_-40px_rgba(255,122,0,0.35)]"
    >
      <div className="overflow-hidden rounded-[21px] bg-[#131212]">
        <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-2.5 font-mono text-[11px] text-white/40">
          <Terminal className="h-3.5 w-3.5" /> connected to mail.forke.space/mcp
          <span className="ml-auto inline-flex items-center gap-1.5 text-emerald-300/70">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Connected
          </span>
        </div>

        <div className="flex h-[430px] flex-col justify-end gap-3.5 overflow-hidden p-4 text-[13.5px] sm:p-5" style={{ opacity: fade }}>
          {asked && (
            <div className="animate-feed-in ml-auto w-fit max-w-[85%] rounded-[12px] rounded-br-[4px] bg-white/[0.07] px-3.5 py-2.5 text-white/85">{ASK}</div>
          )}
          {t > 2400 && (
            <div className="space-y-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
              {TOOLS.map(([n, note, at]) => (
                <Tool key={n} name={n} note={note} t={t} at={at} />
              ))}
            </div>
          )}
          {t > 4900 && (
            <div className="animate-feed-in max-w-[92%] space-y-3 text-white/70">
              <p>I drafted the broadcast and checked it. Before I send it:</p>
              <div className="rounded-[10px] border border-accent/30 bg-accent/[0.06] p-3.5">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-accent-text">Confirmation needed</p>
                <p className="mt-1.5 text-white/80">Launch &ldquo;We&rsquo;re live&rdquo; to 1,284 contacts tagged beta, from hello@acme.com?</p>
              </div>
            </div>
          )}
          {yes && <div className="animate-feed-in ml-auto w-fit rounded-[12px] rounded-br-[4px] bg-white/[0.07] px-3.5 py-2.5 text-white/85">Yes, send it.</div>}
          {t > 8200 && (
            <div className="space-y-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
              <Tool name="send_broadcast" note="confirmed by you" t={t} at={8200} />
            </div>
          )}
          {t > 9300 && (
            <div className="animate-feed-in max-w-[92%] text-white/70">
              <p>Sending now. I&rsquo;ll tell you when the last one is delivered.</p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full rounded-full bg-gradient-to-r from-[#a03a02] via-accent to-[#FFA347]" style={{ width: `${progress * 100}%` }} />
              </div>
              <p className="mt-1.5 font-mono text-[11.5px] tabular-nums text-white/40">
                {Math.round(progress * 1284).toLocaleString('en-US')} / 1,284 delivered
              </p>
            </div>
          )}
        </div>

        {/* composer */}
        <div className="border-t border-white/[0.07] p-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
            <span className="min-h-5 flex-1 truncate text-[13.5px] text-white/80">
              {!asked ? draft : t > 6200 && !yes ? typed('Yes, send it.', t, 6200, 18) : <span className="text-white/30">Ask your agent…</span>}
              {(!asked || (t > 6200 && !yes)) && <span className="animate-caret ml-0.5 inline-block h-4 w-px translate-y-0.5 bg-white/70" />}
            </span>
            <span
              className={clsx(
                'grid h-7 w-7 place-items-center rounded-lg transition-all duration-150',
                (draft.length > 0 && !asked) || (t > 6200 && !yes) ? 'bg-accent text-[#1a0a00]' : 'bg-white/[0.06] text-white/30',
                pressed && 'scale-90',
              )}
            >
              <ArrowUp className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Agents() {
  return (
    <Section id="agents">
      <div className="grid gap-12 px-6 pb-16 pt-20 sm:px-12 sm:pb-20 sm:pt-28 lg:grid-cols-2 lg:items-center">
        <Reveal className="order-2 lg:order-1">
          <AgentChat />
        </Reveal>

        <div className="order-1 lg:order-2">
          <Kicker>Built for AI agents</Kicker>
          <SectionHeading lead="Let your agent run it." muted="You stay in charge." />
          <p className="mt-6 max-w-[480px] text-[16px] leading-7 text-white/50">
            Connect Claude, ChatGPT or Cursor through the MCP server, or use the CLI. Your agent sets up domains, writes
            templates and debugs bounces, and asks you before anything risky.
          </p>
          <ul className="mt-8 space-y-4">
            {LEVELS.map((l) => (
              <li key={l.title} className="flex gap-3">
                <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${l.tone}`} />
                <div>
                  <p className="text-[15px] font-medium text-ink">{l.title}</p>
                  <p className="mt-0.5 text-[14px] leading-6 text-white/50">{l.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex items-center gap-2 text-[13px] text-white/40">
            <ShieldCheck className="h-3.5 w-3.5 text-accent-text" /> Agents never see your password and can never pay.
          </p>
        </div>
      </div>
    </Section>
  )
}
