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

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Reveal, Section, cn } from '@/components/landing/primitives'
import { Kicker, SectionHeading } from './shared'
import { ramp, useLoop, useVisible } from './anim'

type Snippet = { id: string; label: string; file: string; code: string }

const SNIPPETS: Snippet[] = [
  {
    id: 'curl',
    label: 'cURL',
    file: 'terminal',
    code: `curl https://mail.forke.space/api/transactional \\
  -H "Authorization: Bearer $FORKE_MAIL_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: order-1042" \\
  -d '{
    "to": "ada@example.com",
    "from_name": "Acme",
    "from_address": "hi@acme.com",
    "subject": "Your receipt",
    "template": "receipt",
    "data": { "order": "#1042", "total": "₹1,500" }
  }'`,
  },
  {
    id: 'node',
    label: 'Node.js',
    file: 'send.ts',
    code: `const res = await fetch('https://mail.forke.space/api/transactional', {
  method: 'POST',
  headers: {
    Authorization: \`Bearer \${process.env.FORKE_MAIL_API_KEY}\`,
    'Content-Type': 'application/json',
    'Idempotency-Key': 'signup-' + user.id,
  },
  body: JSON.stringify({
    to: user.email,
    from_name: 'Acme',
    from_address: 'hi@acme.com',
    subject: 'Your sign-in code',
    html: \`<p>Your code is <b>\${code}</b></p>\`,
  }),
})`,
  },
  {
    id: 'cli',
    label: 'CLI',
    file: 'terminal',
    code: `brew install forke-org/tap/forke-mail
forke-mail login
forke-mail init          # test key + AGENTS.md notes
forke-mail send \\
  --to you@example.com \\
  --from "Acme <hi@acme.com>" \\
  --subject "Hello" --text "It works"`,
  },
  {
    id: 'mcp',
    label: 'MCP',
    file: 'your AI app',
    code: `# Add as a connector in Claude, ChatGPT or Cursor
https://mail.forke.space/mcp

> Set up Forke Mail for my Next.js app
> Add my domain acme.com
> Write a welcome email template
> Why did the email to ada@example.com bounce?`,
  },
]

const TOKEN = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|#[^\n]*|\$[A-Z_]+|--[a-z-]+|\b(?:const|await|curl|brew|fetch|process|JSON)\b)/g

function highlight(code: string) {
  return code.split(TOKEN).map((part, i) => {
    if (!part) return null
    let cls = ''
    if (/^["'`]/.test(part)) cls = 'text-[#FFC98A]'
    else if (part.startsWith('#')) cls = 'text-white/35'
    else if (part.startsWith('$') || part.startsWith('--')) cls = 'text-accent-text'
    else if (/^(const|await|curl|brew|fetch|process|JSON)$/.test(part)) cls = 'text-[#9FB7FF]'
    return cls ? <span key={i} className={cls}>{part}</span> : <span key={i}>{part}</span>
  })
}

const EVENTS = [
  { label: 'Queued', cls: 'text-white/60 border-white/[0.1]' },
  { label: 'Sent', cls: 'text-sky-300 border-sky-400/25' },
  { label: 'Delivered', cls: 'text-emerald-300 border-emerald-400/25' },
  { label: 'Opened', cls: 'text-accent-text border-accent/30' },
]

/** Types the snippet out, then plays the email's life: queued, sent, delivered, opened. Remounts per tab. */
function Playback({ code }: { code: string }) {
  const [ref, visible] = useVisible<HTMLDivElement>()
  const CPS = 260
  const typedFor = (code.length / CPS) * 1000
  const t = useLoop(typedFor + 9000, visible, typedFor + 6000)
  const shown = code.slice(0, Math.floor((t / 1000) * CPS))
  const doneAt = typedFor + 300
  return (
    <div ref={ref}>
      <pre className="no-scrollbar relative min-h-[300px] overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.75] text-white/80">
        {/* invisible full copy keeps the height steady while the text types in */}
        <code aria-hidden className="invisible block">{code}</code>
        <code className="absolute inset-5">
          {highlight(shown)}
          {shown.length < code.length && <span className="animate-caret ml-px inline-block h-3.5 w-1.5 translate-y-0.5 bg-accent/80" />}
        </code>
        <span className="sr-only">{code}</span>
      </pre>
      <div className="border-t border-white/[0.07] bg-[#0f0e0e] px-5 py-3.5">
        <div className="flex items-center justify-between font-mono text-[11px] text-white/35">
          <span>Response</span>
          <span style={{ opacity: ramp(t, doneAt, doneAt + 200) }}>
            <span className="text-emerald-300">200 OK</span> · em_7Hq2kd91
          </span>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {EVENTS.map((e, i) => {
            const on = ramp(t, doneAt + 300 + i * 900, doneAt + 550 + i * 900)
            return (
              <span key={e.label} className="flex items-center gap-1.5">
                {i > 0 && <span className="h-px w-4 bg-white/10" style={{ opacity: 0.3 + on * 0.7 }} />}
                <span
                  className={cn('rounded-full border px-2 py-0.5 font-mono text-[11px] transition-colors', on > 0.5 ? e.cls : 'border-white/[0.05] text-white/20')}
                  style={{ transform: `scale(${0.94 + on * 0.06})` }}
                >
                  {e.label}
                </span>
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function Quickstart() {
  const [active, setActive] = useState('curl')
  const [copied, setCopied] = useState(false)
  const snippet = SNIPPETS.find((s) => s.id === active) ?? SNIPPETS[0]
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {}
  }
  return (
    <Section id="quickstart">
      <div className="grid grid-cols-1 gap-12 px-6 pb-16 pt-20 sm:px-12 sm:pb-20 sm:pt-28 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center">
        <div>
          <Kicker>Quickstart</Kicker>
          <SectionHeading lead="Your first email" muted="in about a minute." />
          <p className="mt-6 max-w-[440px] text-[16px] leading-7 text-white/50">
            One HTTP call, a few CLI commands, or a sentence to your AI app. Test keys run every request for real but
            never deliver, so you can build before your domain is verified.
          </p>
          <ul className="mt-8 space-y-3 text-[14.5px] text-white/60">
            {['Idempotency keys so a retry never sends twice', 'Templates with {{variables}} filled at send time', 'Webhooks for every delivery, open, click and bounce'].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <Reveal>
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121111] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-2 pr-3">
              <div role="tablist" aria-label="Code examples" className="flex">
                {SNIPPETS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={s.id === active}
                    onClick={() => setActive(s.id)}
                    className={cn(
                      'relative h-11 px-3.5 text-[13px] transition-colors',
                      s.id === active ? 'text-white' : 'text-white/45 hover:text-white/75',
                    )}
                  >
                    {s.label}
                    {s.id === active ? <span className="absolute inset-x-3 bottom-0 h-px bg-accent" /> : null}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden font-mono text-[11px] text-white/30 sm:inline">{snippet.file}</span>
                <button
                  type="button"
                  onClick={copy}
                  aria-label="Copy code"
                  className="grid h-7 w-7 place-items-center rounded-md text-white/45 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <Playback key={snippet.id} code={snippet.code} />
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
