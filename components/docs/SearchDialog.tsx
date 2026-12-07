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

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, FileText, Hash, MessagesSquare, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { SearchEntry } from '@/lib/docs/load'
import { MethodBadge } from './DocsShell'

const SUGGESTED = ['mail/quickstart', 'agents/quickstart', 'mail/api/emails/send', 'mail/domains', 'forke', 'forke/claiming', 'forke/review-pipeline']

type Hit = { entry: SearchEntry; score: number; heading?: string; snippet?: string }

function search(index: SearchEntry[], query: string): Hit[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const hits: Hit[] = []
  for (const e of index) {
    const title = e.title.toLowerCase()
    const text = e.text.toLowerCase()
    let score = 0
    let heading: string | undefined
    let all = true
    for (const w of words) {
      let s = 0
      if (title.startsWith(w)) s += 14
      else if (title.includes(w)) s += 10
      const h = e.headings.find((x) => x.toLowerCase().includes(w))
      if (h) {
        s += 5
        heading ??= h
      }
      if (e.description.toLowerCase().includes(w)) s += 3
      if (e.group.toLowerCase().includes(w) || e.tab.toLowerCase().includes(w)) s += 2
      if (text.includes(w)) s += 1
      if (!s) all = false
      score += s
    }
    if (!all) continue
    let snippet: string | undefined
    const at = text.indexOf(words[0])
    if (at >= 0 && !title.includes(words[0])) {
      const start = Math.max(0, at - 50)
      snippet = (start ? '…' : '') + e.text.slice(start, at + 90).trim() + '…'
    }
    hits.push({ entry: e, score, heading, snippet })
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 12)
}

function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1)
  if (!words.length) return <>{text}</>
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return <>{text.split(re).map((part, i) => (i % 2 ? <mark key={i} className="rounded-sm bg-accent/20 px-0.5 text-white">{part}</mark> : part))}</>
}

const ASK_EXAMPLES = ['How do I send my first email from Node.js?', 'Which plan fits 50,000 emails a month?', 'How do I verify my domain?']

export function SearchDialog({ open, onClose, index, onAsk }: { open: boolean; onClose: () => void; index: SearchEntry[]; onAsk?: (question: string) => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const q = query.trim()
  const results = useMemo<Hit[]>(() => (q ? search(index, q) : SUGGESTED.map((p) => index.find((e) => e.path === p)).filter(Boolean).map((entry) => ({ entry: entry!, score: 0 }))), [index, q])
  const canAsk = Boolean(onAsk && q.length >= 2)
  // one list for the keyboard: the Ask AI row (when there is a question) and then the results
  const offset = canAsk ? 1 : 0
  const count = results.length + offset

  // results grouped by product, in the order their best hit appears
  const groups = useMemo(() => {
    const order: string[] = []
    const by = new Map<string, { hit: Hit; i: number }[]>()
    results.forEach((hit, i) => {
      const key = q ? hit.entry.tab : 'Popular'
      if (!by.has(key)) {
        by.set(key, [])
        order.push(key)
      }
      by.get(key)!.push({ hit, i })
    })
    return order.map((key) => ({ key, items: by.get(key)! }))
  }, [results, q])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      setTimeout(() => input.current?.focus(), 10)
    }
  }, [open])
  // start on the first result; with nothing found, start on Ask AI
  useEffect(() => setActive(canAsk && results.length ? 1 : 0), [q, canAsk, results.length])
  useEffect(() => {
    list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const go = (h: Hit) => {
    onClose()
    const anchor = h.heading ? '#' + h.heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : ''
    router.push(`/docs/${h.entry.path}${anchor}`)
  }
  const choose = (i: number) => {
    if (canAsk && i === 0) onAsk!(q)
    else if (results[i - offset]) go(results[i - offset])
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[10vh]" role="dialog" aria-modal="true" aria-label="Search the docs">
      <div className="absolute inset-0 animate-[docs-fade_0.15s_ease-out] bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-[660px] animate-[docs-in_0.18s_ease-out] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#171615] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.02)_inset]">
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-4">
          <Search className="h-[18px] w-[18px] text-white/40" />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose()
              else if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(count - 1, a + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(0, a - 1))
              } else if (e.key === 'Enter') {
                e.preventDefault()
                if ((e.metaKey || e.ctrlKey) && canAsk) onAsk!(q)
                else choose(active)
              }
            }}
            placeholder={onAsk ? 'Search the docs or ask a question…' : 'Search Forke, Forke Mail, the API and the CLI…'}
            className="h-[58px] flex-1 bg-transparent text-[15.5px] text-white outline-none placeholder:text-white/30"
          />
          {query && (
            <button type="button" onClick={() => { setQuery(''); input.current?.focus() }} aria-label="Clear" className="grid h-7 w-7 place-items-center rounded-md text-white/40 hover:bg-white/[0.06] hover:text-white">
              <X className="h-4 w-4" />
            </button>
          )}
          <button type="button" onClick={onClose} className="rounded-md px-2 py-1 text-[12px] text-white/40 hover:bg-white/[0.06] hover:text-white">
            Close
          </button>
        </div>

        <div ref={list} className="docs-scroll max-h-[min(62vh,520px)] overflow-y-auto p-2">
          {canAsk && (
            <button
              type="button"
              data-i={0}
              onMouseMove={() => setActive(0)}
              onClick={() => onAsk!(q)}
              className={cn(
                'mb-1 flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors',
                active === 0 ? 'border-accent/45 bg-accent/[0.1]' : 'border-accent/20 bg-accent/[0.05]',
              )}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent-text">
                <MessagesSquare className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] text-white">Ask AI about “{q}”</span>
                <span className="block truncate text-[12px] text-white/45">Answers from the docs, live pricing and the API reference, with sources</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-accent-text" />
            </button>
          )}

          {q && results.length === 0 ? (
            <div className="px-6 py-9 text-center">
              <p className="text-[14px] text-white/75">Nothing in the docs matches “{q}”.</p>
              <p className="mt-1 text-[12.5px] text-white/40">
                {onAsk ? 'Ask AI instead: it reads every page and can answer in your own words.' : 'Try a shorter word, like domain, webhook or claim.'}
              </p>
              {onAsk && (
                <button type="button" onClick={() => onAsk(q)} className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-3.5 text-[13px] font-medium text-[#1a0a00] hover:bg-accent-hover">
                  <MessagesSquare className="h-4 w-4" /> Ask AI
                </button>
              )}
            </div>
          ) : (
            groups.map((g) => (
              <div key={g.key} className="mb-1">
                <p className="px-3 pb-1 pt-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-white/30">{g.key}</p>
                {g.items.map(({ hit: h, i }) => {
                  const n = i + offset
                  return (
                    <button
                      key={h.entry.path}
                      data-i={n}
                      onMouseMove={() => setActive(n)}
                      onClick={() => go(h)}
                      className={cn('group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors', n === active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]')}
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.02] text-white/45">
                        {h.entry.method ? <MethodBadge method={h.entry.method} className="w-auto bg-transparent px-0 text-[8.5px]" /> : h.heading ? <Hash className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 text-[13.5px] text-white">
                          <span className="truncate"><Highlight text={h.entry.title} query={q} /></span>
                          {h.heading ? <span className="truncate text-white/40">› <Highlight text={h.heading} query={q} /></span> : null}
                        </span>
                        <span className="mt-0.5 block truncate text-[12px] text-white/40">{h.snippet ? <Highlight text={h.snippet} query={q} /> : h.entry.description}</span>
                      </span>
                      <ArrowRight className={cn('mt-1.5 h-3.5 w-3.5 shrink-0 transition-opacity', n === active ? 'text-white/50 opacity-100' : 'opacity-0')} />
                    </button>
                  )
                })}
              </div>
            ))
          )}

          {!q && onAsk && (
            <div className="mb-1 mt-1 border-t border-white/[0.05] pt-2">
              <p className="px-3 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-white/30">Or ask AI</p>
              <div className="flex flex-wrap gap-1.5 px-3 pb-2 pt-1">
                {ASK_EXAMPLES.map((ex) => (
                  <button key={ex} type="button" onClick={() => onAsk(ex)} className="rounded-full border border-white/[0.09] px-2.5 py-1 text-[12px] text-white/60 transition-colors hover:border-accent/40 hover:text-white">
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-white/[0.06] px-4 py-2.5 text-[11px] text-white/35">
          <span>{onAsk ? 'Search pages, or ask AI for an answer with sources' : 'Search pages and sections'}</span>
          <span className="ml-auto">For agents: <a href="/docs/llms.txt" className="text-white/55 hover:text-white">llms.txt</a> · <a href="/docs/agents/docs-for-agents" onClick={onClose} className="text-white/55 hover:text-white">docs MCP</a></span>
        </div>
      </div>
    </div>
  )
}
