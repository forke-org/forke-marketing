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

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, CornerDownRight, FileText, Loader2, MessagesSquare, RotateCcw, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { SearchEntry } from '@/lib/docs/load'

/** Answers come from the Go backend (Bedrock), through the same-origin proxy at /api/docs/search. */

type Citation = { title: string; url: string; heading?: string; number?: number }
type Message =
  | { role: 'user'; content: string }
  | { role: 'assistant'; content: string; citations: Citation[]; followUps: string[]; failed?: boolean }

const STORE = 'forke-docs-assistant'
const SITE = 'https://www.forke.space'

const STARTERS: Record<string, string[]> = {
  forke: ['How do I claim my first task?', 'How does the review pipeline decide a verdict?', 'When do I get paid, and how?'],
  mail: ['How do I send my first email?', 'How do I verify my domain?', 'What happens when I reach my monthly limit?'],
  api: ['How do I send an email with an idempotency key?', 'How do webhooks get signed?', 'Which endpoint lists my contacts?'],
  agents: ['How do I connect Claude to Forke Mail?', 'What can my agent do without asking me?', 'How do I install the CLI?'],
}

/** A docs page for a cited URL, so answers can show real page cards. */
function pageFor(url: string, byPath: Map<string, SearchEntry>) {
  try {
    const u = new URL(url, SITE)
    if ((u.host === 'www.forke.space' || u.host === 'forke.space') && (u.pathname === '/docs' || u.pathname.startsWith('/docs/'))) {
      const path = u.pathname.replace(/^\/docs\/?/, '').replace(/\/$/, '')
      return { internal: `/docs${path ? '/' + path : ''}${u.hash}`, entry: byPath.get(path) }
    }
  } catch {}
  return null
}

function hostOf(url: string) {
  try {
    return new URL(url).host
  } catch {
    return 'forke.space'
  }
}

/* ----------------------------------------------------------------- tiny, safe markdown */

function inline(text: string, cite: (n: number) => ReactNode, key = ''): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\[([^\]]+)\]\(([^)\s]+)\))|(\[(\d{1,2})\])/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const k = `${key}-${i++}`
    if (m[1]) out.push(<code key={k} className="docs-inline-code">{m[1].slice(1, -1)}</code>)
    else if (m[2]) out.push(<strong key={k} className="font-medium text-white">{m[2].slice(2, -2)}</strong>)
    else if (m[3]) out.push(<SmartLink key={k} href={m[5]}>{m[4]}</SmartLink>)
    else if (m[6]) out.push(<Fragment key={k}>{cite(Number(m[7]))}</Fragment>)
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

function SmartLink({ href, children }: { href: string; children: ReactNode }) {
  let url: URL | null = null
  try {
    url = new URL(href, SITE)
  } catch {}
  if (!url || url.protocol !== 'https:') return <>{children}</>
  const local = (url.host === 'www.forke.space' || url.host === 'forke.space') && url.pathname.startsWith('/docs')
  const cls = 'text-accent-text underline decoration-accent/30 underline-offset-2 hover:decoration-accent'
  return local ? (
    <Link href={url.pathname + url.hash} className={cls}>{children}</Link>
  ) : (
    <a href={url.href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
  )
}

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [done, setDone] = useState(false)
  return (
    <div className="group relative my-3 overflow-hidden rounded-lg border border-white/[0.08] bg-[#0f0e0e]">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-1.5 font-mono text-[10.5px] text-white/35">
        <span>{lang || 'code'}</span>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(code).then(() => { setDone(true); setTimeout(() => setDone(false), 1400) }).catch(() => {})}
          className="flex items-center gap-1 text-white/45 hover:text-white"
          aria-label="Copy code"
        >
          {done ? <Check className="h-3 w-3 text-accent" /> : <Copy className="h-3 w-3" />}
        </button>
      </div>
      <pre className="docs-scroll overflow-x-auto p-3 font-mono text-[12px] leading-[1.7] text-white/80"><code>{code}</code></pre>
    </div>
  )
}

function Markdown({ text, cite }: { text: string; cite: (n: number) => ReactNode }) {
  const blocks: ReactNode[] = []
  const lines = text.replace(/\r/g, '').split('\n')
  let i = 0
  let k = 0
  while (i < lines.length) {
    const line = lines[i]
    const fence = line.match(/^```\s*([\w+-]*)/)
    if (fence) {
      const code: string[] = []
      i++
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++])
      i++
      blocks.push(<CodeBlock key={k++} code={code.join('\n')} lang={fence[1]} />)
      continue
    }
    if (/^\s*[-*] /.test(line) || /^\s*\d+[.)] /.test(line)) {
      const ordered = /^\s*\d/.test(line)
      const items: string[] = []
      while (i < lines.length && (ordered ? /^\s*\d+[.)] /.test(lines[i]) : /^\s*[-*] /.test(lines[i]))) {
        items.push(lines[i].replace(/^\s*(?:[-*]|\d+[.)]) /, ''))
        i++
      }
      const List = ordered ? 'ol' : 'ul'
      blocks.push(
        <List key={k++} className={cn('my-2 space-y-1 pl-5', ordered ? 'list-decimal' : 'list-disc', 'marker:text-white/30')}>
          {items.map((it, n) => <li key={n}>{inline(it, cite, `${k}-${n}`)}</li>)}
        </List>,
      )
      continue
    }
    const heading = line.match(/^#{1,4} (.+)/)
    if (heading) {
      blocks.push(<p key={k++} className="mt-3 mb-1 font-medium text-white">{inline(heading[1], cite, String(k))}</p>)
      i++
      continue
    }
    if (!line.trim()) {
      i++
      continue
    }
    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^```|^\s*[-*] |^\s*\d+[.)] |^#{1,4} /.test(lines[i])) para.push(lines[i++])
    blocks.push(<p key={k++} className="my-2">{inline(para.join(' '), cite, String(k))}</p>)
  }
  return <div className="text-[13.5px] leading-[1.65] text-white/75">{blocks}</div>
}

/* ----------------------------------------------------------------- the panel */

export function useAssistantAvailable() {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    let live = true
    fetch('/api/docs/search', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && setEnabled(Boolean(d?.enabled)))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  return enabled
}

export function Assistant({
  open,
  onClose,
  index,
  page,
  tab,
  pending: incoming,
  onConsumed,
}: {
  open: boolean
  onClose: () => void
  index: SearchEntry[]
  /** current docs path, so "this page" questions work */
  page: string
  tab: string
  /** a question handed over from search */
  pending: string | null
  onConsumed: () => void
}) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const abort = useRef<AbortController | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const byPath = useMemo(() => new Map(index.map((e) => [e.path, e])), [index])
  const current = byPath.get(page)

  // keep the conversation for this tab session
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || '[]')
      if (Array.isArray(saved)) setMessages(saved.slice(-20))
    } catch {}
  }, [])
  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-20)))
    } catch {}
  }, [messages])

  useEffect(() => {
    if (open) setTimeout(() => field.current?.focus(), 60)
    // lets the shared cookie banner step out of the panel's way (see docs.css)
    document.documentElement.classList.toggle('docs-assistant-open', open)
    return () => document.documentElement.classList.remove('docs-assistant-open')
  }, [open])
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])
  useEffect(() => () => abort.current?.abort(), [])

  const ask = useCallback(
    async (question: string, about?: string) => {
      const q = question.trim()
      if (q.length < 2 || busy) return
      const history = messages
        .filter((m) => !(m.role === 'assistant' && m.failed))
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
      setMessages((m) => [...m, { role: 'user', content: q }])
      setInput('')
      setBusy(true)
      abort.current?.abort()
      const ctl = new AbortController()
      abort.current = ctl
      let reply: Message
      try {
        const res = await fetch('/api/docs/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q, history, page: about ?? page }),
          signal: ctl.signal,
        })
        const data = res.ok ? await res.json() : null
        if (!res.ok || !data) {
          reply = {
            role: 'assistant',
            content: res.status === 429 ? 'Lots of people are asking right now. Try again in a few seconds.' : 'Answers are unavailable right now. Search the docs with ⌘K in the meantime.',
            citations: [],
            followUps: [],
            failed: true,
          }
        } else if (data.status === 'clarify' && typeof data.clarification_question === 'string') {
          reply = { role: 'assistant', content: data.clarification_question, citations: [], followUps: [] }
        } else if (!data.answer) {
          reply = {
            role: 'assistant',
            content: "I couldn't find that in the published docs. Try rephrasing, or write to support@forke.space and a person will help.",
            citations: [],
            followUps: Array.isArray(data.follow_ups) ? data.follow_ups.slice(0, 3) : [],
          }
        } else {
          reply = {
            role: 'assistant',
            content: String(data.answer),
            citations: Array.isArray(data.citations) ? data.citations.flatMap((c: { title?: string; source_url?: string; heading?: string; number?: number }) =>
              typeof c?.source_url === 'string' && typeof c.title === 'string' ? [{ title: c.title, url: c.source_url, heading: c.heading, number: c.number }] : []) : [],
            followUps: Array.isArray(data.follow_ups) ? data.follow_ups.slice(0, 3) : [],
          }
        }
      } catch {
        if (ctl.signal.aborted) return
        reply = { role: 'assistant', content: 'The connection dropped. Try again.', citations: [], followUps: [], failed: true }
      }
      setMessages((m) => [...m, reply])
      setBusy(false)
    },
    [busy, messages, page],
  )

  // a question handed over from ⌘K search
  useEffect(() => {
    if (open && incoming) {
      onConsumed()
      ask(incoming)
    }
  }, [open, incoming, onConsumed, ask])

  const reset = () => {
    abort.current?.abort()
    setBusy(false)
    setMessages([])
  }

  return (
    <aside
      aria-label="Ask the docs"
      aria-hidden={!open}
      className={cn(
        'fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-white/[0.08] bg-[#151414] shadow-[-40px_0_120px_-20px_rgba(0,0,0,0.8)] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] sm:w-[460px]',
        open ? 'translate-x-0' : 'pointer-events-none translate-x-full',
      )}
    >
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-white/[0.07] px-4">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent/15 text-accent-text">
          <MessagesSquare className="h-4 w-4" />
        </span>
        <div className="leading-tight">
          <p className="text-[14px] font-medium text-white">Ask the docs</p>
          <p className="text-[11px] text-white/40">Answers from published Forke pages, with sources</p>
        </div>
        <div className="ml-auto flex items-center gap-1">
          {messages.length > 0 && (
            <button type="button" onClick={reset} aria-label="New conversation" className="grid h-8 w-8 place-items-center rounded-lg text-white/45 hover:bg-white/[0.05] hover:text-white">
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-lg text-white/45 hover:bg-white/[0.05] hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div ref={scroller} className="docs-scroll flex-1 overflow-y-auto px-4 py-5" aria-live="polite">
        {messages.length === 0 ? (
          <div>
            <p className="text-[20px] font-medium tracking-[-0.02em] text-white">How can I help?</p>
            <p className="mt-1.5 text-[13.5px] leading-6 text-white/50">Ask about Forke, Forke Mail, the API, the CLI or connecting your AI app. I&apos;ll answer from the docs and link the pages.</p>
            {current && (
              <button
                type="button"
                onClick={() => ask(`Summarise the "${current.title}" page and tell me the key steps.`, page)}
                className="mt-5 flex w-full items-center gap-3 rounded-xl border border-accent/25 bg-accent/[0.06] px-3.5 py-3 text-left transition-colors hover:border-accent/40"
              >
                <FileText className="h-4 w-4 shrink-0 text-accent-text" />
                <span className="min-w-0">
                  <span className="block text-[11px] text-white/40">Ask about this page</span>
                  <span className="block truncate text-[13.5px] text-white">{current.title}</span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-white/40" />
              </button>
            )}
            <p className="mt-6 mb-2 text-[11.5px] text-white/35">Try asking</p>
            <div className="space-y-1.5">
              {(STARTERS[tab] ?? STARTERS.mail).map((s) => (
                <button key={s} type="button" onClick={() => ask(s)} className="flex w-full items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-left text-[13.5px] text-white/70 transition-colors hover:border-white/[0.14] hover:text-white">
                  <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-white/30" />
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((m, n) =>
              m.role === 'user' ? (
                <div key={n} className="ml-auto w-fit max-w-[88%] rounded-[12px] rounded-br-[4px] bg-white/[0.07] px-3.5 py-2.5 text-[13.5px] text-white/90">{m.content}</div>
              ) : (
                <Answer key={n} message={m} byPath={byPath} onFollow={ask} last={n === messages.length - 1} onLink={onClose} />
              ),
            )}
            {busy && (
              <div className="flex items-center gap-2 text-[13px] text-white/45">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Reading the docs…
              </div>
            )}
          </div>
        )}
      </div>

      <form
        className="shrink-0 border-t border-white/[0.07] p-3"
        onSubmit={(e) => {
          e.preventDefault()
          ask(input)
        }}
      >
        <div className="flex items-end gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] p-2 focus-within:border-white/[0.18]">
          <textarea
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, 600))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                ask(input)
              } else if (e.key === 'Escape') onClose()
            }}
            rows={1}
            placeholder={messages.length ? 'Ask a follow-up…' : 'Ask anything about the docs…'}
            className="max-h-32 min-h-8 flex-1 resize-none bg-transparent px-1.5 py-1 text-[13.5px] text-white placeholder:text-white/30 focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || input.trim().length < 2}
            aria-label="Send"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-[#1a0a00] transition-opacity disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 px-1 text-[11px] text-white/30">AI answers can be wrong. Check the linked pages before acting on them.</p>
      </form>
    </aside>
  )
}

function Answer({
  message,
  byPath,
  onFollow,
  last,
  onLink,
}: {
  message: Extract<Message, { role: 'assistant' }>
  byPath: Map<string, SearchEntry>
  onFollow: (q: string) => void
  last: boolean
  onLink: () => void
}) {
  const cite = (n: number) => {
    const c = message.citations.find((entry, index) => (entry.number ?? index + 1) === n)
    if (!c) return null
    const p = pageFor(c.url, byPath)
    const cls = 'mx-0.5 inline-grid h-[18px] min-w-[18px] -translate-y-px place-items-center rounded-md bg-white/[0.08] px-1 align-middle font-mono text-[10px] text-white/60 no-underline hover:bg-accent/20 hover:text-accent-text'
    return p ? <Link href={p.internal} className={cls} title={c.title}>{n}</Link> : <a href={c.url} target="_blank" rel="noopener noreferrer" className={cls} title={c.title}>{n}</a>
  }
  return (
    <div className="animate-[docs-in_0.2s_ease-out]">
      <Markdown text={message.content} cite={cite} />

      {message.citations.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {message.citations.map((c, n) => {
            const p = pageFor(c.url, byPath)
            const body = (
              <>
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-white/[0.06] font-mono text-[10.5px] text-white/50">{c.number ?? n + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] text-white/35">
                    {p?.entry ? `${p.entry.tab} · ${p.entry.group}` : hostOf(c.url)}
                  </span>
                  <span className="block truncate text-[13px] text-white/85">{p?.entry?.title ?? c.title}</span>
                  {p?.entry?.description && <span className="mt-0.5 line-clamp-1 block text-[12px] text-white/40">{p.entry.description}</span>}
                </span>
                {p ? <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/30" /> : <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/30" />}
              </>
            )
            const cls = 'flex items-center gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2 transition-colors hover:border-white/[0.15] hover:bg-white/[0.04]'
            return p ? (
              <Link key={c.url + (c.number ?? n + 1)} href={p.internal} className={cls} onClick={() => window.innerWidth < 640 && onLink()}>{body}</Link>
            ) : (
              <a key={c.url + (c.number ?? n + 1)} href={c.url} target="_blank" rel="noopener noreferrer" className={cls}>{body}</a>
            )
          })}
        </div>
      )}

      {last && message.followUps.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {message.followUps.map((f) => (
            <button key={f} type="button" onClick={() => onFollow(f)} className="rounded-full border border-white/[0.09] px-2.5 py-1 text-[12px] text-white/60 transition-colors hover:border-accent/40 hover:text-white">
              {f}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
