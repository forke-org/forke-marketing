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

import { useEffect, useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

/**
 * While Ask AI works: Forke's asterisk turning and breathing, a playful phrase that changes every
 * couple of seconds (picked to fit the question), a timer, and the real steps underneath.
 */

const POOLS: { match: RegExp; words: string[] }[] = [
  {
    match: /price|pricing|plan|cost|₹|\$|inr|usd|cheap|pay|billing|upgrade/i,
    words: ['Counting the emails', 'Comparing the plans', 'Doing the maths', 'Checking live prices', 'Weighing up the options', 'Reading the price tags'],
  },
  {
    match: /code|node|python|php|ruby|go\b|curl|api|endpoint|send|sdk|fetch|integrat|backend|webhook/i,
    words: ['Reading the source', 'Lining up the brackets', 'Finding the right snippet', 'Checking the endpoint', 'Tracing the request', 'Copying the example'],
  },
  {
    match: /down|status|uptime|outage|working|incident/i,
    words: ['Taking a pulse', 'Pinging the servers', 'Reading the status board', 'Checking the uptime'],
  },
  {
    match: /claude|chatgpt|cursor|mcp|agent|ai app/i,
    words: ['Wiring up the connector', 'Asking the MCP server nicely', 'Reading the agent guide', 'Checking what agents can do'],
  },
  {
    match: /task|claim|bounty|escrow|founder|developer|review|verdict|xp|level/i,
    words: ['Reading the rulebook', 'Following the review pipeline', 'Checking the escrow', 'Looking up the levels'],
  },
]

const ALWAYS = [
  'Rummaging through the docs',
  'Cross-checking the sources',
  'Reading the fine print',
  'Following the breadcrumbs',
  'Connecting the dots',
  'Untangling the question',
  'Leafing through the pages',
  'Double-checking the facts',
  'Polishing the answer',
  'Thinking it through',
]

function shuffle<T>(list: T[], seed: number) {
  const out = [...list]
  let s = seed || 1
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function Thinking({ steps, question }: { steps: string[]; question: string }) {
  const words = useMemo(() => {
    const fitting = POOLS.filter((p) => p.match.test(question)).flatMap((p) => p.words)
    const seed = [...question].reduce((a, c) => a + c.charCodeAt(0), 0)
    // phrases that fit the question come first, then the general ones
    return [...shuffle(fitting, seed), ...shuffle(ALWAYS, seed + 7)]
  }, [question])
  const [n, setN] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const word = setInterval(() => setN((i) => i + 1), 2100)
    const clock = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 250)
    return () => {
      clearInterval(word)
      clearInterval(clock)
    }
  }, [])
  const phrase = words[n % words.length]
  const done = steps.slice(0, -1).slice(-3)
  const now = steps[steps.length - 1]

  return (
    <div className="animate-[docs-in_0.25s_ease-out]" role="status" aria-live="polite" aria-label={`Thinking: ${now ?? phrase}`}>
      <div className="flex items-center gap-3">
        <span aria-hidden className="docs-think-mark relative grid h-7 w-7 shrink-0 place-items-center">
          <span className="absolute inset-0 rounded-full bg-accent/15 blur-md" />
          <span className="docs-think-star relative font-semibold leading-none text-accent">*</span>
        </span>
        <span className="min-w-0 flex-1 overflow-hidden">
          <span key={n} className="docs-think-word docs-think-shimmer block truncate text-[13.5px] font-medium">
            {phrase}…
          </span>
        </span>
        <span className="shrink-0 font-mono text-[10.5px] tabular-nums text-white/30">{elapsed}s</span>
      </div>
      {(done.length > 0 || now) && (
        <div className="ml-[38px] mt-2 space-y-1 border-l border-white/[0.07] pl-3">
          {done.map((s, i) => (
            <div key={i + s} className="flex items-center gap-1.5 text-[11.5px] text-white/35">
              <Check className="h-3 w-3 shrink-0 text-emerald-300/70" />
              <span className="truncate">{s}</span>
            </div>
          ))}
          {now && (
            <div className={cn('flex items-center gap-1.5 text-[11.5px] text-white/60')}>
              <span className="relative ml-[3px] mr-[3px] flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              <span className="truncate">{now}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
