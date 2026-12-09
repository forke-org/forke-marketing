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

import { Fragment, useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { AlertTriangle, ArrowRight, ArrowUpRight, Check, CircleCheck, Copy, Info, Lightbulb } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { MethodBadge } from './DocsShell'


/* The typed answer blocks the docs assistant returns, and how each one is drawn. */

export type Step = { title: string; detail?: string }
export type Status = { name: string; state: string; uptime_30d: string }
export type LinkRef = { title: string; source_url: string }

/** What the reader has chosen once and shouldn't be asked again. */
export type Prefs = { product?: string; role?: string }
export type SetPref = (key: keyof Prefs, value: string | undefined) => void

export type Block =
  | { type: 'markdown'; text: string }
  | { type: 'callout'; text: string; tone?: 'tip' | 'warning' | 'note' }
  | { type: 'code'; code: string; language?: string; title?: string }
  | { type: 'table'; columns: string[]; rows: string[][]; caption?: string }
  | { type: 'steps'; items: Step[]; title?: string }
  | { type: 'status'; status: Status[] }
  | { type: 'pages'; links: LinkRef[] }


const SITE = 'https://www.forke.space'

/* ----------------------------------------------------------------- your values */

/** Placeholders in the docs' examples, and what a reader can put in their place. */
export type Values = { from: string; to: string; domain: string; name: string }
const STORE = 'forke-docs-your-values'
export const EMPTY_VALUES: Values = { from: '', to: '', domain: '', name: '' }

export function loadValues(): Values {
  try {
    return { ...EMPTY_VALUES, ...JSON.parse(sessionStorage.getItem(STORE) || '{}') }
  } catch {
    return EMPTY_VALUES
  }
}
export function saveValues(v: Values) {
  try {
    sessionStorage.setItem(STORE, JSON.stringify(v))
  } catch {}
}

const SAMPLE_FROM = /\b(?:hi|hello|noreply|no-reply|team)@(?:acme\.(?:com|dev|co)|example\.com)\b/g
const SAMPLE_TO = /\b(?:you|ada|user|test)@example\.com\b/g
const SAMPLE_DOMAIN = /\bacme\.(?:com|dev)\b/g
const SAMPLE_NAME = /(['"`])Acme\1/g

export function personalise(code: string, v: Values) {
  let out = code
  if (v.from) out = out.replace(SAMPLE_FROM, v.from)
  if (v.to) out = out.replace(SAMPLE_TO, v.to)
  if (v.domain) out = out.replace(SAMPLE_DOMAIN, v.domain)
  if (v.name) out = out.replace(SAMPLE_NAME, (_m, q) => `${q}${v.name}${q}`)
  return out
}

export function usesSamples(code: string) {
  return new RegExp(`${SAMPLE_FROM.source}|${SAMPLE_TO.source}|${SAMPLE_DOMAIN.source}|${SAMPLE_NAME.source}`).test(code)
}

/* ----------------------------------------------------------------- inline markdown */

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

export function inline(text: string, cite: (n: number) => ReactNode, key = ''): ReactNode[] {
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

export function Markdown({ text, cite, values }: { text: string; cite: (n: number) => ReactNode; values?: Values }) {
  const blocks: ReactNode[] = []
  const lines = text.replace(/\r/g, '').split('\n')
  let i = 0
  let k = 0
  while (i < lines.length) {
    const line = lines[i]
    const fence = line.match(/^\s*```\s*([\w+-]*)/)
    if (fence) {
      const code: string[] = []
      i++
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++])
      i++
      blocks.push(<CodeBlock key={k++} code={code.join('\n')} language={fence[1]} values={values} />)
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
    while (i < lines.length && lines[i].trim() && !/^\s*```|^\s*[-*] |^\s*\d+[.)] |^#{1,4} /.test(lines[i])) para.push(lines[i++])
    blocks.push(<p key={k++} className="my-2 first:mt-0 last:mb-0">{inline(para.join(' '), cite, String(k))}</p>)
  }
  return <div className="text-[13.5px] leading-[1.65] text-white/75">{blocks}</div>
}

/* ----------------------------------------------------------------- code */

const highlighted = new Map<string, string>()

function useHighlight(code: string, language: string) {
  const key = language + '\n' + code
  const [html, setHtml] = useState<string | null>(() => highlighted.get(key) ?? null)
  useEffect(() => {
    if (highlighted.has(key)) {
      setHtml(highlighted.get(key)!)
      return
    }
    let live = true
    fetch('/api/docs/highlight', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, lang: language }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.html === 'string') {
          highlighted.set(key, d.html)
          if (live) setHtml(d.html)
        }
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [key, code, language])
  return html
}

const LANG_LABEL: Record<string, string> = { ts: 'TypeScript', tsx: 'TypeScript', js: 'JavaScript', javascript: 'JavaScript', typescript: 'TypeScript', bash: 'Terminal', sh: 'Terminal', shell: 'Terminal', python: 'Python', py: 'Python', go: 'Go', php: 'PHP', ruby: 'Ruby', rb: 'Ruby', rust: 'Rust', java: 'Java', csharp: 'C#', json: 'JSON', http: 'HTTP', dotenv: '.env', env: '.env', text: 'Text', yaml: 'YAML', html: 'HTML' }

export function CodeBlock({ code, language = '', title, values }: { code: string; language?: string; title?: string; values?: Values }) {
  const shown = values ? personalise(code, values) : code
  const lang = language.toLowerCase()
  const html = useHighlight(shown, lang || 'text')
  const [done, setDone] = useState(false)
  return (
    <div className="group/code relative my-3 overflow-hidden rounded-xl border border-white/[0.08] bg-[#101010]">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] px-3 py-1.5">
        <span className="truncate font-mono text-[10.5px] text-white/40">{title ? `${LANG_LABEL[lang] ?? (lang || 'Code')} · ${title}` : LANG_LABEL[lang] ?? (lang || 'Code')}</span>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(shown).then(() => { setDone(true); setTimeout(() => setDone(false), 1400) }).catch(() => {})}
          className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-white/45 hover:bg-white/[0.06] hover:text-white"
          aria-label="Copy code"
        >
          {done ? <Check className="h-3 w-3 text-accent" /> : <Copy className="h-3 w-3" />}
          {done ? 'Copied' : 'Copy'}
        </button>
      </div>
      {html ? (
        <div className="docs-code docs-scroll overflow-x-auto [&_pre.shiki]:!px-3.5 [&_pre.shiki]:!py-3 [&_pre.shiki]:!text-[12px]" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="docs-scroll overflow-x-auto px-3.5 py-3 font-mono text-[12px] leading-[1.7] text-white/80"><code>{shown}</code></pre>
      )}
    </div>
  )
}

const samples = new Map<string, Promise<{ language: string; code: string; title?: string }[]>>()


/** Code from a language guide, with tabs to see the same example in another language. */

/* ----------------------------------------------------------------- table, steps, callout */

function TableBlock({ columns, rows, caption, cite }: { columns: string[]; rows: string[][]; caption?: string; cite: (n: number) => ReactNode }) {
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-white/[0.08]">
      <div className="docs-scroll overflow-x-auto">
        <table className="docs-table w-full border-collapse text-left text-[12.5px]">
          <thead>
            <tr className="bg-white/[0.03]">
              {columns.map((c, i) => (
                <th key={i} className="whitespace-nowrap border-b border-white/[0.07] px-3 py-2 font-medium text-white/70">{inline(c, cite, `h${i}`)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-white/[0.05] last:border-0">
                {r.map((cell, j) => (
                  <td key={j} className={cn('px-3 py-2 align-top text-white/70', j === 0 && 'font-medium text-white/85')}>{inline(cell, cite, `c${i}-${j}`)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && <p className="border-t border-white/[0.06] px-3 py-1.5 text-[11px] text-white/40">{caption}</p>}
    </div>
  )
}

function StepsBlock({ items, title, cite, values }: { items: Step[]; title?: string; cite: (n: number) => ReactNode; values?: Values }) {
  const [done, setDone] = useState<Record<number, boolean>>({})
  const count = Object.values(done).filter(Boolean).length
  return (
    <div className="my-3 rounded-xl border border-white/[0.08] bg-white/[0.015]">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-3.5 py-2">
        <span className="text-[12px] font-medium text-white/70">{title || 'Steps'}</span>
        <span className="font-mono text-[10.5px] text-white/35">{count}/{items.length} done</span>
      </div>
      <ol className="divide-y divide-white/[0.05]">
        {items.map((s, i) => (
          <li key={i} className="flex gap-3 px-3.5 py-3">
            <button
              type="button"
              onClick={() => setDone((d) => ({ ...d, [i]: !d[i] }))}
              aria-label={done[i] ? `Mark step ${i + 1} not done` : `Mark step ${i + 1} done`}
              className={cn(
                'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border font-mono text-[10px] transition-colors',
                done[i] ? 'border-accent bg-accent text-[#1a0a00]' : 'border-white/[0.18] text-white/50 hover:border-accent/60',
              )}
            >
              {done[i] ? <Check className="h-3 w-3" /> : i + 1}
            </button>
            <div className={cn('min-w-0 flex-1 transition-opacity', done[i] && 'opacity-50')}>
              <p className="text-[13.5px] font-medium leading-6 text-white/90">{inline(s.title, cite, `s${i}`)}</p>
              {s.detail && (
                <div className="mt-0.5">
                  <Markdown text={s.detail} cite={cite} values={values} />
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Callout({ text, tone = 'note', cite }: { text: string; tone?: string; cite: (n: number) => ReactNode }) {
  const look = tone === 'warning'
    ? { Icon: AlertTriangle, cls: 'border-amber-400/25 bg-amber-400/[0.06]', icon: 'text-amber-300' }
    : tone === 'tip'
      ? { Icon: Lightbulb, cls: 'border-accent/25 bg-accent/[0.06]', icon: 'text-accent-text' }
      : { Icon: Info, cls: 'border-sky-400/20 bg-sky-400/[0.05]', icon: 'text-sky-300' }
  return (
    <div className={cn('my-3 flex gap-2.5 rounded-xl border px-3.5 py-3', look.cls)}>
      <look.Icon className={cn('mt-0.5 h-4 w-4 shrink-0', look.icon)} />
      <div className="min-w-0 flex-1 [&_p]:!my-0">
        <Markdown text={text} cite={cite} />
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- live data blocks */


const money = (currency: string, minor: number) =>
  currency === 'INR' ? '₹' + Math.round(minor / 100).toLocaleString('en-IN') : '$' + (minor % 100 ? (minor / 100).toFixed(2) : (minor / 100).toLocaleString('en-US'))

/** The cheapest self-serve plan for a volume, counting extra emails (up to 20% over the plan). */

const STOPS = [1000, 3000, 5000, 10000, 20000, 30000, 45000, 60000, 72000, 100000, 150000, 200000, 240000]



const SERIES_COLORS = ['#FF7A00', '#FFA347', '#7DD3FC', '#A78BFA', '#34D399']



function StatusBlock({ status }: { status: Status[] }) {
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-white/[0.08]">
      {status.map((s) => {
        const ok = s.state === 'operational'
        return (
          <div key={s.name} className="flex items-center gap-2.5 border-b border-white/[0.05] px-3 py-2 last:border-0">
            <span className={cn('h-2 w-2 rounded-full', ok ? 'bg-emerald-400' : s.state.startsWith('degraded') ? 'bg-amber-400' : 'bg-red-400')} />
            <span className="flex-1 text-[13px] text-white/85">{s.name}</span>
            <span className={cn('text-[11.5px]', ok ? 'text-emerald-300/80' : 'text-amber-200')}>{ok ? 'Operational' : s.state}</span>
            <span className="w-16 text-right font-mono text-[11px] text-white/40">{s.uptime_30d}</span>
          </div>
        )
      })}
      <a href="https://status.forke.space" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 border-t border-white/[0.06] px-3 py-1.5 text-[11px] text-white/45 hover:text-white">
        <CircleCheck className="h-3 w-3" /> Live from status.forke.space · 30-day uptime <ArrowUpRight className="h-3 w-3" />
      </a>
    </div>
  )
}


/* ----------------------------------------------------------------- the dispatcher */

export function Blocks({
  blocks,
  cite,
  values,
  pageCard,
  prefs,
  onPref,
}: {
  blocks: Block[]
  cite: (n: number) => ReactNode
  values?: Values
  pageCard: (l: LinkRef) => ReactNode
  prefs?: Prefs
  onPref?: SetPref
}) {
  return (
    <div>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'markdown':
            return <div key={i} className="my-2 first:mt-0"><Markdown text={b.text} cite={cite} values={values} /></div>
          case 'callout':
            return <Callout key={i} text={b.text} tone={b.tone} cite={cite} />
          case 'code':
            return <CodeBlock key={i} code={b.code} language={b.language} title={b.title} values={values} />
          case 'table':
            return <TableBlock key={i} columns={b.columns} rows={b.rows} caption={b.caption} cite={cite} />
          case 'steps':
            return <StepsBlock key={i} items={b.items} title={b.title} cite={cite} values={values} />
          case 'status':
            return <StatusBlock key={i} status={b.status} />
          case 'pages':
            return <div key={i} className="my-3 space-y-1.5">{b.links.map((l) => <Fragment key={l.source_url}>{pageCard(l)}</Fragment>)}</div>
          default:
            return null
        }
      })}
    </div>
  )
}

/** Whether any code in these blocks uses the docs' sample addresses, so the "your values" bar is worth showing. */
export function hasSampleCode(blocks: Block[]) {
  return blocks.some((b) =>
    (b.type === 'code' && usesSamples(b.code)) ||
    (b.type === 'steps' && b.items.some((s) => !!s.detail && /```/.test(s.detail) && usesSamples(s.detail))) ||
    (b.type === 'markdown' && /```/.test(b.text) && usesSamples(b.text)),
  )
}
