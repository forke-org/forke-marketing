/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import { ShieldCheck, Terminal } from 'lucide-react'
import { Painting, Reveal, Section } from '@/components/landing/primitives'
import { Kicker, SectionHeading } from './shared'

const LEVELS = [
  { tone: 'bg-emerald-400', title: 'Runs on its own', body: 'Reading anything, adding a domain, saving templates and segments, sending with a test key.' },
  { tone: 'bg-accent', title: 'Asks you in the chat first', body: 'Sending real email, launching a broadcast, creating or revoking keys.' },
  { tone: 'bg-red-400', title: "Marked can't be undone", body: 'Deleting things and anything that involves money. It tells you before you answer.' },
]

export default function Agents() {
  return (
    <Section id="agents">
      <div className="grid gap-12 px-6 pb-16 pt-20 sm:px-12 sm:pb-20 sm:pt-28 lg:grid-cols-2 lg:items-center">
        <Reveal className="order-2 lg:order-1">
          <Painting src="/paintings/night-haze.webp" position="center 60%" className="rounded-[22px] border border-white/[0.06] p-4 sm:p-6">
            <div className="float-layer overflow-hidden rounded-[14px] border border-white/[0.1] bg-[#141313]/95 text-[13.5px] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur">
              <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-2.5 font-mono text-[11px] text-white/40">
                <Terminal className="h-3.5 w-3.5" /> connected to mail.forke.space/mcp
              </div>
              <div className="space-y-4 p-4 sm:p-5">
                <div className="ml-auto w-fit max-w-[85%] rounded-[12px] rounded-br-[4px] bg-white/[0.07] px-3.5 py-2.5 text-white/85">
                  Send the launch announcement to everyone tagged beta.
                </div>
                <div className="max-w-[92%] space-y-3 text-white/70">
                  <p>I drafted the broadcast and checked it. Before I send it:</p>
                  <div className="rounded-[10px] border border-accent/30 bg-accent/[0.06] p-3.5">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-accent-text">Confirmation needed</p>
                    <p className="mt-1.5 text-white/80">Launch “We&rsquo;re live” to 1,284 contacts tagged beta, from hello@acme.com?</p>
                  </div>
                  <p className="text-white/50">Reply yes to send, or tell me what to change.</p>
                </div>
                <div className="ml-auto w-fit rounded-[12px] rounded-br-[4px] bg-white/[0.07] px-3.5 py-2.5 text-white/85">Yes, send it.</div>
              </div>
            </div>
          </Painting>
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
