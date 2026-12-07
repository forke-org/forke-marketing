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

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, CornerDownRight, FileText, LifeBuoy, Maximize2, MessagesSquare, Minimize2, Pencil, Terminal, RefreshCw, RotateCcw, SlidersHorizontal, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { SearchEntry } from '@/lib/docs/load'
import { Blocks, CODE_LANGS, EMPTY_VALUES, hasSampleCode, loadValues, Markdown, saveValues, type Block, type LinkRef, type Prefs, type SetPref, type Values } from './AnswerBlocks'
import { Thinking } from './Thinking'
import { actionsFor, ActionRow, ConnectCard, DemoCard, MCP_URL, wantsConnect } from './AnswerExtras'

/**
 * Ask AI. Answers come from the Go backend (Bedrock tools over the docs, live plans, the API spec and
 * status) through the same-origin proxy at /api/docs/search, streamed so the panel can show progress.
 */

type Citation = { title: string; url: string; heading?: string; number?: number }
type Option = { label: string; query: string; pref?: { key: keyof Prefs; value: string } }
type Reply = {
  options?: Option[]
  role: 'assistant'
  content: string
  blocks?: Block[]
  citations: Citation[]
  followUps: string[]
  id?: string
  failed?: boolean
  feedback?: 1 | -1
  question?: string
}
type Message = { role: 'user'; content: string } | Reply

const STORE = 'forke-docs-assistant'
const PREFS = 'forke-docs-prefs'

const PREF_LABEL: Record<string, Record<string, string>> = {
  currency: { INR: '₹ INR', USD: '$ USD' },
  cycle: { monthly: 'Monthly', yearly: 'Yearly' },
  language: Object.fromEntries([...CODE_LANGS.map((l) => [l.id, l.label]), ['nextjs', 'Next.js'], ['express', 'Express'], ['django', 'Django'], ['laravel', 'Laravel'], ['rails', 'Rails'], ['java', 'Java'], ['dotnet', '.NET'], ['rust', 'Rust']]),
  product: { mail: 'Forke Mail', cli: 'CLI', agents: 'AI app', forke: 'Forke tasks' },
  role: { developer: 'Developer', founder: 'Founder' },
}
const SITE = 'https://www.forke.space'

const STARTERS: Record<string, string[]> = {
  forke: ['How do I claim my first task?', 'How does the review pipeline decide a verdict?', 'When do I get paid, and how?'],
  mail: ['How do I send my first email from Node.js?', 'Which plan fits 50,000 emails a month?', 'How do I verify my domain?'],
  api: ['What fields does the send email endpoint accept?', 'How do webhooks get signed?', 'How do I stop a retry sending twice?'],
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

function citationsFrom(data: { citations?: unknown }): Citation[] {
  return Array.isArray(data.citations)
    ? data.citations.flatMap((c: { title?: string; source_url?: string; heading?: string; number?: number }) =>
        typeof c?.source_url === 'string' && typeof c.title === 'string' ? [{ title: c.title, url: c.source_url, heading: c.heading, number: c.number }] : [])
    : []
}

const NOT_FOUND = "I couldn't find that in the published docs. Try rephrasing, or write to support@forke.space and a person will help."

/* ----------------------------------------------------------------- availability */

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

/* ----------------------------------------------------------------- the panel */

export function Assistant({
  open,
  onClose,
  index,
  page,
  tab,
  pending: incoming,
  onConsumed,
  dock,
}: {
  /** on wide screens: the panel's width, its drag handle, and a wide/normal toggle */
  dock?: { width: number; handle: React.ReactNode; wide: boolean; toggleWide: () => void }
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
  const [progress, setProgress] = useState<string[]>([])
  const [values, setValues] = useState<Values>(EMPTY_VALUES)
  const [prefs, setPrefs] = useState<Prefs>({})
  const abort = useRef<AbortController | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const byPath = useMemo(() => new Map(index.map((e) => [e.path, e])), [index])
  const current = byPath.get(page)

  // keep the conversation and the reader's values for this tab session
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || '[]')
      if (Array.isArray(saved)) setMessages(saved.slice(-20))
    } catch {}
    setValues(loadValues())
    try {
      setPrefs(JSON.parse(sessionStorage.getItem(PREFS) || '{}'))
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
  }, [messages, busy, progress])
  useEffect(() => () => abort.current?.abort(), [])

  const ask = useCallback(
    async (question: string, about?: string, replaceLast = false, context?: string) => {
      const q = question.trim()
      if (q.length < 2 || busy) return
      // A typed answer to a clarifying question is sent with that question, so it stands on its own.
      const sent = context ? `${context} ${q}` : q
      const base = replaceLast ? messages.slice(0, -1) : messages
      const history = base
        .filter((m) => !(m.role === 'assistant' && m.failed))
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
      setMessages(replaceLast ? base : [...base, { role: 'user', content: q }])
      if (replaceLast) history.pop() // the question being asked again is sent as the query, not history
      setInput('')
      setBusy(true)
      setProgress([])
      abort.current?.abort()
      const ctl = new AbortController()
      abort.current = ctl
      const finish = (reply: Reply) => {
        setMessages((m) => [...m, { ...reply, question: sent }])
        setBusy(false)
        setProgress([])
      }
      try {
        const res = await fetch('/api/docs/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
          body: JSON.stringify({ query: sent, history, page: about ?? page, prefs }),
          signal: ctl.signal,
        })
        if (!res.ok || !res.body) {
          finish({
            role: 'assistant',
            content: res.status === 429 ? 'Lots of people are asking right now. Try again in a few seconds.' : 'Answers are unavailable right now. Try searching the docs in the meantime.',
            citations: [],
            followUps: [],
            failed: true,
          })
          return
        }
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let answered = false
        const handle = (line: string) => {
          if (!line.trim()) return
          let msg: Record<string, unknown>
          try {
            msg = JSON.parse(line)
          } catch {
            return
          }
          if (msg.type === 'progress' && typeof msg.text === 'string') {
            setProgress((p) => [...p, msg.text as string].slice(-5))
          } else if (msg.type === 'error') {
            answered = true
            finish({ role: 'assistant', content: 'Answers are unavailable right now. Try searching the docs in the meantime.', citations: [], followUps: [], failed: true })
          } else if (msg.type === 'answer' || msg.status) {
            answered = true
            const followUps = Array.isArray(msg.follow_ups) ? (msg.follow_ups as string[]).slice(0, 3) : []
            if (msg.status === 'clarify' && typeof msg.clarification_question === 'string') {
              const options = Array.isArray(msg.options) ? (msg.options as Option[]).filter((o) => typeof o?.label === 'string' && typeof o?.query === 'string').slice(0, 6) : undefined
              finish({ role: 'assistant', content: msg.clarification_question, citations: [], followUps, id: msg.id as string, options })
            } else if (msg.status !== 'answer') {
              finish({ role: 'assistant', content: NOT_FOUND, citations: [], followUps, id: msg.id as string })
            } else {
              const blocks = Array.isArray(msg.blocks) ? (msg.blocks as Block[]) : undefined
              finish({ role: 'assistant', content: String(msg.answer || ''), blocks, citations: citationsFrom(msg), followUps, id: msg.id as string })
            }
          }
        }
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          let nl: number
          while ((nl = buffer.indexOf('\n')) >= 0) {
            handle(buffer.slice(0, nl))
            buffer = buffer.slice(nl + 1)
          }
        }
        handle(buffer)
        if (!answered) finish({ role: 'assistant', content: 'The connection dropped. Try again.', citations: [], followUps: [], failed: true })
      } catch {
        if (ctl.signal.aborted) return
        finish({ role: 'assistant', content: 'The connection dropped. Try again.', citations: [], followUps: [], failed: true })
      }
    },
    [busy, messages, page, prefs],
  )

  // a question handed over from search
  useEffect(() => {
    if (open && incoming) {
      onConsumed()
      ask(incoming)
    }
  }, [open, incoming, onConsumed, ask])

  const reset = () => {
    abort.current?.abort()
    setBusy(false)
    setProgress([])
    setMessages([])
  }

  const rate = (index: number, helpful: boolean) => {
    setMessages((all) => all.map((m, i) => (i === index && m.role === 'assistant' ? { ...m, feedback: helpful ? 1 : -1 } : m)))
    const m = messages[index]
    if (m?.role === 'assistant' && m.id) {
      fetch('/api/docs/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: m.id, helpful }) }).catch(() => {})
    }
  }

  const setPref: SetPref = useCallback((key, value) => {
    setPrefs((p) => {
      const next = { ...p, [key]: value } as Prefs
      if (!value) delete next[key]
      try {
        sessionStorage.setItem(PREFS, JSON.stringify(next))
      } catch {}
      return next
    })
  }, [])

  const updateValues = (v: Values) => {
    setValues(v)
    saveValues(v)
  }

  return (
    <aside
      aria-label="Ask the docs"
      aria-hidden={!open}
      className={cn(
        'docs-dock fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-white/[0.08] bg-[#151414] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
        dock ? 'shadow-[-24px_0_60px_-30px_rgba(0,0,0,0.7)]' : 'shadow-[-40px_0_120px_-20px_rgba(0,0,0,0.8)] sm:w-[480px]',
        open ? 'translate-x-0' : 'pointer-events-none translate-x-full',
      )}
      style={dock ? { width: dock.width } : undefined}
    >
      {dock && open && dock.handle}
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-white/[0.07] px-4">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent/15 text-accent-text">
          <MessagesSquare className="h-4 w-4" />
        </span>
        <div className="leading-tight">
          <p className="text-[14px] font-medium text-white">Ask the docs</p>
          <p className="text-[11px] text-white/40">Answers from published Forke pages and live data, with sources</p>
        </div>
        <div className="ml-auto flex items-center gap-1">
          {dock && (
            <button type="button" onClick={dock.toggleWide} aria-label={dock.wide ? 'Make the panel narrower' : 'Make the panel wider'} title={dock.wide ? 'Narrower' : 'Wider'} className="grid h-8 w-8 place-items-center rounded-lg text-white/45 hover:bg-white/[0.05] hover:text-white">
              {dock.wide ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          )}
          {messages.length > 0 && (
            <button type="button" onClick={reset} aria-label="New conversation" title="New conversation" className="grid h-8 w-8 place-items-center rounded-lg text-white/45 hover:bg-white/[0.05] hover:text-white">
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-lg text-white/45 hover:bg-white/[0.05] hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div ref={scroller} className="docs-scroll flex-1 overflow-y-auto px-4 py-5" aria-live="polite">
        {messages.length === 0 && !busy ? (
          <div>
            <p className="text-[20px] font-medium tracking-[-0.02em] text-white">How can I help?</p>
            <p className="mt-1.5 text-[13.5px] leading-6 text-white/50">
              Ask about Forke, Forke Mail, the API, plans or connecting your AI app. I read the docs, live pricing, the API reference and status, then answer with code, tables and links.
            </p>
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
                <Answer
                  key={n}
                  message={m}
                  byPath={byPath}
                  last={n === messages.length - 1}
                  busy={busy}
                  values={values}
                  onValues={updateValues}
                  onFollow={(q) => ask(q)}
                  onLink={onClose}
                  onRate={(helpful) => rate(n, helpful)}
                  onRetry={() => m.question && ask(m.question, undefined, true)}
                  prefs={prefs}
                  onPref={setPref}
                  onOption={(o) => {
                    if (o.pref) setPref(o.pref.key, o.pref.value)
                    ask(o.query)
                  }}
                  onAnswer={(a, cq) => ask(a, undefined, false, cq)}
                />
              ),
            )}
            {busy && <Thinking steps={progress} question={messages[messages.length - 1]?.role === 'user' ? messages[messages.length - 1].content : ''} />}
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
        {Object.keys(prefs).length > 0 && (
          <div className="mb-2 flex flex-wrap items-center gap-1.5 px-0.5">
            <span className="text-[10.5px] text-white/30">Answering for</span>
            {(Object.entries(prefs) as [keyof Prefs, string][]).map(([k, v]) => (
              <span key={k} className="inline-flex items-center gap-1 rounded-full border border-white/[0.09] bg-white/[0.03] py-0.5 pl-2 pr-1 text-[11px] text-white/70">
                {k === 'currency' ? (
                  <button type="button" onClick={() => setPref('currency', v === 'INR' ? 'USD' : 'INR')} title="Switch currency" className="hover:text-white">
                    {PREF_LABEL.currency[v] ?? v}
                  </button>
                ) : (
                  PREF_LABEL[k]?.[v] ?? v
                )}
                <button type="button" onClick={() => setPref(k, undefined)} aria-label={`Forget ${k}`} className="grid h-4 w-4 place-items-center rounded-full text-white/35 hover:bg-white/[0.08] hover:text-white">
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            ))}
          </div>
        )}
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

/** The reader's own from-address, recipient and domain, swapped into every code example. */
function ValuesBar({ values, onChange }: { values: Values; onChange: (v: Values) => void }) {
  const [open, setOpen] = useState(false)
  const filled = Object.values(values).filter(Boolean).length
  const field = (key: keyof Values, label: string, placeholder: string) => (
    <label className="block">
      <span className="text-[10.5px] text-white/40">{label}</span>
      <input
        value={values[key]}
        onChange={(e) => onChange({ ...values, [key]: e.target.value.slice(0, 120) })}
        placeholder={placeholder}
        spellCheck={false}
        className="mt-0.5 h-8 w-full rounded-md border border-white/[0.09] bg-black/20 px-2 font-mono text-[12px] text-white placeholder:text-white/25 focus:border-accent/50 focus:outline-none"
      />
    </label>
  )
  return (
    <div className="my-2 rounded-xl border border-white/[0.07] bg-white/[0.015]">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-white/60 hover:text-white">
        <SlidersHorizontal className="h-3.5 w-3.5 text-accent-text" />
        Use your own values in the code
        <span className="ml-auto font-mono text-[10.5px] text-white/35">{filled ? `${filled} set` : 'optional'}</span>
      </button>
      {open && (
        <div className="grid grid-cols-2 gap-2 border-t border-white/[0.06] px-3 py-2.5">
          {field('from', 'From address', 'hi@yourapp.com')}
          {field('to', 'Send a test to', 'you@yourapp.com')}
          {field('domain', 'Your domain', 'yourapp.com')}
          {field('name', 'Sender name', 'Your App')}
        </div>
      )}
    </div>
  )
}

/** The last row of a clarifying question: tap it and it becomes a box for the reader's own answer. */
function OtherOption({ onSend }: { onSend: (q: string) => void }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const row = 'flex h-11 items-center gap-2.5 rounded-xl border px-3 text-left text-[13px] transition-all'
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${row} border-dashed border-white/[0.12] bg-transparent text-white/50 hover:-translate-y-px hover:border-accent/45 hover:text-white`}
      >
        <Pencil className="h-3.5 w-3.5 shrink-0 text-white/40" />
        Other — type your own
      </button>
    )
  const send = () => {
    const q = text.trim()
    if (q.length >= 2) onSend(q)
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
      className={`${row} border-accent/45 bg-accent/[0.04] pr-1.5`}
    >
      <Pencil className="h-3.5 w-3.5 shrink-0 text-accent-text" />
      <input
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 600))}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation()
            setOpen(false)
          }
        }}
        onBlur={() => !text.trim() && setOpen(false)}
        placeholder="Type your answer…"
        className="min-w-0 flex-1 bg-transparent text-[13px] text-white placeholder:text-white/30 focus:outline-none"
      />
      <button
        type="submit"
        disabled={text.trim().length < 2}
        aria-label="Send your answer"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-[#1a0a00] transition-opacity disabled:opacity-30"
        onMouseDown={(e) => e.preventDefault()}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </form>
  )
}

function Answer({
  message,
  byPath,
  last,
  busy,
  values,
  onValues,
  onFollow,
  onLink,
  onRate,
  onRetry,
  prefs,
  onPref,
  onOption,
  onAnswer,
}: {
  prefs: Prefs
  onPref: SetPref
  onOption: (o: Option) => void
  onAnswer: (answer: string, question: string) => void
  message: Reply
  byPath: Map<string, SearchEntry>
  last: boolean
  busy: boolean
  values: Values
  onValues: (v: Values) => void
  onFollow: (q: string) => void
  onLink: () => void
  onRate: (helpful: boolean) => void
  onRetry: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [prompted, setPrompted] = useState(false)
  const cite = (n: number) => {
    const c = message.citations.find((entry, index) => (entry.number ?? index + 1) === n)
    if (!c) return null
    const p = pageFor(c.url, byPath)
    const cls = 'mx-0.5 inline-grid h-[18px] min-w-[18px] -translate-y-px place-items-center rounded-md bg-white/[0.08] px-1 align-middle font-mono text-[10px] text-white/60 no-underline hover:bg-accent/20 hover:text-accent-text'
    return p ? <Link href={p.internal} className={cls} title={c.title}>{n}</Link> : <a href={c.url} target="_blank" rel="noopener noreferrer" className={cls} title={c.title}>{n}</a>
  }
  const card = (title: string, url: string, n?: number) => {
    const p = pageFor(url, byPath)
    const body = (
      <>
        {n != null && <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-white/[0.06] font-mono text-[10.5px] text-white/50">{n}</span>}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[11px] text-white/35">{p?.entry ? `${p.entry.tab} · ${p.entry.group}` : hostOf(url)}</span>
          <span className="block truncate text-[13px] text-white/85">{p?.entry?.title ?? title}</span>
          {p?.entry?.description && <span className="mt-0.5 line-clamp-1 block text-[12px] text-white/40">{p.entry.description}</span>}
        </span>
        {p ? <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/30" /> : <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/30" />}
      </>
    )
    const cls = 'flex items-center gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2 transition-colors hover:border-white/[0.15] hover:bg-white/[0.04]'
    return p ? (
      <Link key={url + n} href={p.internal} className={cls} onClick={() => window.innerWidth < 640 && onLink()}>{body}</Link>
    ) : (
      <a key={url + n} href={url} target="_blank" rel="noopener noreferrer" className={cls}>{body}</a>
    )
  }
  const blocks = message.blocks ?? []
  const answered = !message.failed && (blocks.length > 0 || message.citations.length > 0)
  return (
    <div className="animate-[docs-in_0.2s_ease-out]">
      {blocks.length > 0 && hasSampleCode(blocks) && <ValuesBar values={values} onChange={onValues} />}
      {blocks.length > 0 ? (
        <Blocks blocks={blocks} cite={cite} values={values} prefs={prefs} onPref={onPref} pageCard={(l: LinkRef) => card(l.title, l.source_url)} />
      ) : (
        <Markdown text={message.content} cite={cite} values={values} />
      )}

      {message.options && message.options.length > 0 && (
        <div className="mt-2.5 grid gap-1.5">
          {message.options.map((o) => (
            <button
              key={o.label}
              type="button"
              disabled={!last || busy}
              onClick={() => onOption(o)}
              className="flex h-11 items-center gap-2.5 rounded-xl border border-white/[0.09] bg-white/[0.02] px-3 text-left text-[13px] text-white/80 transition-all hover:-translate-y-px hover:border-accent/45 hover:bg-accent/[0.06] hover:text-white disabled:pointer-events-none disabled:opacity-40"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70" />
              {o.label}
              <ArrowRight className="ml-auto h-3.5 w-3.5 text-white/30" />
            </button>
          ))}
          {last && !busy && <OtherOption onSend={(q) => onAnswer(q, message.content)} />}
        </div>
      )}

      {answered && <Extras message={message} byPath={byPath} />}

      {message.citations.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-[11px] text-white/35">Sources</p>
          <div className="space-y-1.5">{message.citations.map((c, n) => card(c.title, c.url, c.number ?? n + 1))}</div>
        </div>
      )}

      {(answered || message.failed) && (
        <div className="mt-2.5 flex items-center gap-0.5 text-white/35">
          {answered && (
            <>
              <button type="button" onClick={() => onRate(true)} aria-label="Helpful" title="Helpful" className={cn('grid h-7 w-7 place-items-center rounded-md hover:bg-white/[0.05] hover:text-white', message.feedback === 1 && 'text-emerald-300')}>
                <ThumbsUp className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => onRate(false)} aria-label="Not helpful" title="Not helpful" className={cn('grid h-7 w-7 place-items-center rounded-md hover:bg-white/[0.05] hover:text-white', message.feedback === -1 && 'text-red-300')}>
                <ThumbsDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(message.content).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400) }).catch(() => {})}
                aria-label="Copy answer"
                title="Copy answer"
                className="grid h-7 w-7 place-items-center rounded-md hover:bg-white/[0.05] hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(asPrompt(message)).then(() => { setPrompted(true); setTimeout(() => setPrompted(false), 1400) }).catch(() => {})}
                aria-label="Copy as a prompt for your AI app"
                title="Copy as a prompt for your AI app"
                className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-[11px] hover:bg-white/[0.05] hover:text-white"
              >
                {prompted ? <Check className="h-3.5 w-3.5 text-accent" /> : <Terminal className="h-3.5 w-3.5" />} Prompt
              </button>
            </>
          )}
          {last && message.question && !busy && (
            <button type="button" onClick={onRetry} aria-label="Ask again" title="Ask again" className="grid h-7 w-7 place-items-center rounded-md hover:bg-white/[0.05] hover:text-white">
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          )}
          {message.feedback === 1 && <span className="ml-1.5 text-[11px] text-white/35">Thanks for the feedback</span>}
          {(message.feedback === -1 || message.failed) && (
            <a href={supportMail(message)} className="ml-1.5 inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-[11px] text-white/55 hover:bg-white/[0.05] hover:text-white">
              <LifeBuoy className="h-3.5 w-3.5" /> Still stuck? Email support
            </a>
          )}
        </div>
      )}

      {last && message.followUps.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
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

/* ----------------------------------------------------------------- extras under an answer */

function citedPaths(message: Reply) {
  const out: string[] = []
  for (const c of message.citations) {
    try {
      const u = new URL(c.url, SITE)
      if (u.pathname.startsWith('/docs')) out.push(u.pathname.replace(/^\/docs\/?/, '').replace(/\/$/, ''))
      else if (u.hash === '#pricing') out.push('forke-mail#pricing')
    } catch {}
  }
  return [...new Set(out)]
}

function Extras({ message, byPath }: { message: Reply; byPath: Map<string, SearchEntry> }) {
  const paths = citedPaths(message)
  const question = message.question ?? ''
  const blocks = message.blocks ?? []
  const connect = wantsConnect(question, paths)
  // the first cited page with a demo, unless the answer already shows that thing live
  const withDemo = paths
    .slice(0, 2)
    .filter((p) => !connect || p.startsWith('agents/'))
    .map((p) => byPath.get(p))
    .find((e) => e?.demos?.length)
  const demo = withDemo && !(withDemo.demos![0] === 'connect' && connect) && !blocks.some((b) => b.type === 'dns_check') ? withDemo : undefined
  const actions = actionsFor(paths)
  if (!connect && !demo && !actions.length) return null
  return (
    <>
      {connect && <ConnectCard question={question} paths={paths} />}
      {demo && <DemoCard name={demo.demos![0]} title={demo.title} href={`/docs/${demo.path}`} />}
      <ActionRow actions={actions} />
    </>
  )
}

/** The answer as a prompt a reader can paste into their own AI app, with the sources to read. */
function asPrompt(m: Reply) {
  const links = m.citations.map((c) => `- ${c.title}: ${c.url}`).join('\n')
  return `Help me with this in my project, using Forke's docs as the source of truth.\n\nMy question: ${m.question ?? ''}\n\nWhat the Forke docs say:\n${m.content}\n${links ? `\nRead these pages first:\n${links}\n` : ''}\nIf Forke Mail is connected (${MCP_URL}), use its tools; ask me before anything that sends real email or creates keys.`
}

function supportMail(m: Reply) {
  const body = `Hi Forke team,\n\nI asked the docs assistant:\n${m.question ?? ''}\n\nIt answered:\n${(m.content || '').slice(0, 1200)}\n\nWhat I actually need:\n`
  return `mailto:support@forke.space?subject=${encodeURIComponent('Docs question')}&body=${encodeURIComponent(body)}`
}
