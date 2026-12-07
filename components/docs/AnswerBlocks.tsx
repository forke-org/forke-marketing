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
export type PlanCard = { id: string; name: string; price: string; period: string; emails: string; highlights: string[]; popular?: boolean }
export type Series = { name: string; points: [number, number][] }
export type Param = { name: string; in: string; type: string; required: boolean; description: string }
export type Endpoint = { method: string; path: string; summary: string; params: Param[]; example?: string; responses: string[] }
export type Status = { name: string; state: string; uptime_30d: string }
export type LinkRef = { title: string; source_url: string }
export type RawPlan = { id: string; name: string; emails: number; contacts: number; usd_month: number; inr_month: number; usd_extra: number; inr_extra: number; extra_ok: boolean; custom?: boolean }

/** What the reader has chosen once and shouldn't be asked again. */
export type Prefs = { currency?: 'USD' | 'INR'; cycle?: 'monthly' | 'yearly'; language?: string; product?: string; role?: string }
export type SetPref = (key: keyof Prefs, value: string | undefined) => void

/** The language guides offered as tabs on code from a guide. */
export const CODE_LANGS: { id: string; label: string }[] = [
  { id: 'nodejs', label: 'Node.js' },
  { id: 'python', label: 'Python' },
  { id: 'php', label: 'PHP' },
  { id: 'go', label: 'Go' },
  { id: 'ruby', label: 'Ruby' },
  { id: 'curl', label: 'cURL' },
]

export type Block =
  | { type: 'markdown'; text: string }
  | { type: 'callout'; text: string; tone?: 'tip' | 'warning' | 'note' }
  | { type: 'code'; code: string; language?: string; title?: string; guide?: string; index?: number }
  | { type: 'table'; columns: string[]; rows: string[][]; caption?: string }
  | { type: 'steps'; items: Step[]; title?: string }
  | { type: 'pricing'; plans: PlanCard[]; currency?: string; cycle?: string; title?: string; variants?: Record<string, PlanCard[]>; raw?: RawPlan[]; emails?: number }
  | { type: 'chart'; series: Series[]; title?: string; x_label?: string; y_label?: string; currency?: string }
  | { type: 'endpoint'; endpoint: Endpoint }
  | { type: 'status'; status: Status[] }
  | { type: 'pages'; links: LinkRef[] }
  | { type: 'dns_check'; domain: string; dns: DnsRow[] }

export type DnsRow = { record: string; name: string; expected: string; found?: string; state: 'ok' | 'missing' | 'warn' | 'info'; note?: string }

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

function loadSamples(lang: string) {
  if (!samples.has(lang)) {
    samples.set(lang, fetch(`/api/docs/sample?lang=${lang}`).then((r) => (r.ok ? r.json() : { samples: [] })).then((d) => d.samples ?? []).catch(() => []))
  }
  return samples.get(lang)!
}

/** Code from a language guide, with tabs to see the same example in another language. */
function GuideCode({ block, values, prefs, onPref }: { block: Extract<Block, { type: 'code' }>; values?: Values; prefs?: Prefs; onPref?: SetPref }) {
  const [lang, setLang] = useState(block.guide!)
  const [shown, setShown] = useState({ code: block.code, language: block.language, title: block.title })
  const [loading, setLoading] = useState(false)
  const tabs = CODE_LANGS.some((l) => l.id === block.guide) ? CODE_LANGS : [{ id: block.guide!, label: block.guide! }, ...CODE_LANGS]
  const pick = async (id: string) => {
    if (id === lang) return
    setLang(id)
    onPref?.('language', id)
    if (id === block.guide) {
      setShown({ code: block.code, language: block.language, title: block.title })
      return
    }
    setLoading(true)
    const list = await loadSamples(id)
    const sample = list[block.index ?? 0] ?? list[0]
    if (sample) setShown({ code: sample.code, language: sample.language, title: sample.title })
    setLoading(false)
  }
  void prefs
  return (
    <div className="my-3">
      <div className="docs-scroll-x -mb-px flex gap-0.5 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => pick(t.id)}
            className={cn(
              'shrink-0 rounded-t-lg border border-b-0 px-2.5 py-1 text-[11.5px] transition-colors',
              t.id === lang ? 'border-white/[0.08] bg-[#101010] text-white' : 'border-transparent text-white/40 hover:text-white/75',
            )}
          >
            {t.label}
          </button>
        ))}
        {loading && <span className="self-center pl-2 text-[11px] text-white/35">Loading…</span>}
      </div>
      <div className="[&>div]:mt-0 [&>div]:rounded-tl-none">
        <CodeBlock code={shown.code} language={shown.language} title={shown.title} values={values} />
      </div>
    </div>
  )
}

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

function Toggle<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-lg border border-white/[0.08] bg-black/20 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn('rounded-md px-2 py-0.5 text-[11px] transition-colors', value === o.value ? 'bg-white/[0.1] text-white' : 'text-white/45 hover:text-white')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

const money = (currency: string, minor: number) =>
  currency === 'INR' ? '₹' + Math.round(minor / 100).toLocaleString('en-IN') : '$' + (minor % 100 ? (minor / 100).toFixed(2) : (minor / 100).toLocaleString('en-US'))

/** The cheapest self-serve plan for a volume, counting extra emails (up to 20% over the plan). */
function bestPlan(raw: RawPlan[], emails: number, currency: string) {
  let best: { plan: RawPlan; cost: number } | null = null
  for (const p of raw) {
    if (p.custom) continue
    let cost = currency === 'INR' ? p.inr_month : p.usd_month
    if (emails > p.emails) {
      if (!p.extra_ok || emails > p.emails * 1.2) continue
      cost += Math.ceil((emails - p.emails) / 1000) * (currency === 'INR' ? p.inr_extra : p.usd_extra)
    }
    if (!best || cost < best.cost) best = { plan: p, cost }
  }
  return best
}

const STOPS = [1000, 3000, 5000, 10000, 20000, 30000, 45000, 60000, 72000, 100000, 150000, 200000, 240000]

function PlanCards({ plans }: { plans: PlanCard[] }) {
  return (
    <div className={cn('grid gap-2', plans.length > 1 && 'grid-cols-2')}>
      {plans.map((p) => (
        <div key={p.id} className={cn('relative rounded-xl border p-3 transition-colors', p.popular ? 'border-accent/40 bg-accent/[0.06]' : 'border-white/[0.08] bg-white/[0.02]')}>
          {p.popular && <span className="absolute right-2.5 top-2.5 rounded-full bg-accent/15 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wide text-accent-text">Popular</span>}
          <p className="text-[12.5px] font-medium text-white/80">{p.name}</p>
          <p className="mt-1 text-[20px] font-medium tracking-[-0.02em] text-white">
            {p.price} <span className="text-[11px] font-normal text-white/40">{p.period}</span>
          </p>
          <p className="mt-1 text-[12px] text-accent-text">{p.emails}</p>
          <ul className="mt-2 space-y-1">
            {p.highlights.map((h) => (
              <li key={h} className="flex items-start gap-1.5 text-[11.5px] leading-4 text-white/55">
                <Check className="mt-px h-3 w-3 shrink-0 text-white/35" />
                {h}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function PricingBlock({ block, prefs, onPref }: { block: Extract<Block, { type: 'pricing' }>; prefs?: Prefs; onPref?: SetPref }) {
  const [currency, setCurrency] = useState<'USD' | 'INR'>(prefs?.currency ?? (block.currency === 'INR' ? 'INR' : 'USD'))
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>(prefs?.cycle ?? (block.cycle === 'yearly' ? 'yearly' : 'monthly'))
  const [emails, setEmails] = useState(block.emails ?? 0)
  const isFit = Boolean(block.emails && block.raw?.length)
  const pickCurrency = (c: 'USD' | 'INR') => {
    setCurrency(c)
    onPref?.('currency', c)
  }
  const pickCycle = (c: 'monthly' | 'yearly') => {
    setCycle(c)
    onPref?.('cycle', c)
  }
  let plans = block.variants?.[`${currency}-${cycle}`] ?? block.plans
  let title = block.title
  if (isFit) {
    const fit = bestPlan(block.raw!, emails, currency)
    const card = fit && (block.variants?.[`${currency}-monthly`] ?? block.plans).find((p) => p.id === fit.plan.id)
    plans = fit && card ? [{ ...card, price: money(currency, fit.cost), period: 'a month in total', popular: false }] : []
    title = `Best fit for ${emails.toLocaleString('en-US')} emails a month`
  }
  const stop = STOPS.reduce((best, v, i) => (Math.abs(v - emails) < Math.abs(STOPS[best] - emails) ? i : best), 0)
  return (
    <div className="my-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        {title && <p className="mr-auto text-[12px] font-medium text-white/60">{title}</p>}
        {!title && <span className="mr-auto" />}
        {block.variants && !isFit && <Toggle value={cycle} onChange={pickCycle} options={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} />}
        {(block.variants || block.raw) && <Toggle value={currency} onChange={pickCurrency} options={[{ value: 'INR', label: '₹ INR' }, { value: 'USD', label: '$ USD' }]} />}
      </div>
      {isFit && (
        <div className="mb-2 rounded-xl border border-white/[0.07] bg-white/[0.015] px-3 py-2.5">
          <div className="flex items-center justify-between text-[11.5px] text-white/50">
            <span>Emails a month</span>
            <span className="font-mono text-white">{emails.toLocaleString('en-US')}</span>
          </div>
          <input
            type="range"
            min={0}
            max={STOPS.length - 1}
            step={1}
            value={stop}
            onChange={(e) => setEmails(STOPS[Number(e.target.value)])}
            aria-label="Emails a month"
            className="mt-2 w-full accent-[#FF7A00]"
          />
        </div>
      )}
      {plans.length ? <PlanCards plans={plans} /> : <p className="rounded-xl border border-white/[0.08] px-3 py-3 text-[12.5px] text-white/60">Above the self-serve plans: Enterprise is arranged with the team at support@forke.space.</p>}
      <a href={`${SITE}/forke-mail#pricing`} className="mt-2 inline-flex items-center gap-1 text-[11.5px] text-white/45 hover:text-white">
        Live from Forke Mail pricing <ArrowUpRight className="h-3 w-3" />
      </a>
    </div>
  )
}

const SERIES_COLORS = ['#FF7A00', '#FFA347', '#7DD3FC', '#A78BFA', '#34D399']

function ChartBlock({ series, title, x_label, y_label, currency }: { series: Series[]; title?: string; x_label?: string; y_label?: string; currency?: string }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 400
  const H = 190
  const pad = { l: 44, r: 10, t: 10, b: 26 }
  const xs = series.flatMap((s) => s.points.map((p) => p[0]))
  const ys = series.flatMap((s) => s.points.map((p) => p[1]))
  const xMax = Math.max(1, ...xs)
  const yMax = Math.max(1, ...ys) * 1.1
  const sx = (x: number) => pad.l + (x / xMax) * (W - pad.l - pad.r)
  const sy = (y: number) => H - pad.b - (y / yMax) * (H - pad.t - pad.b)
  const money = (v: number) => (currency === 'INR' ? '₹' : '$') + (v >= 1000 ? `${Math.round(v / 100) / 10}k` : Math.round(v).toString())
  const qty = (v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`)
  const ticks = [0, 0.25, 0.5, 0.75, 1]
  const hx = hover == null ? null : (hover / 20) * xMax
  return (
    <figure className="my-3 rounded-xl border border-white/[0.08] bg-white/[0.015] p-3">
      {title && <figcaption className="mb-2 text-[12px] font-medium text-white/70">{title}</figcaption>}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={title || 'Chart'}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
          const x = ((e.clientX - r.left) / r.width) * W
          setHover(Math.max(0, Math.min(20, Math.round(((x - pad.l) / (W - pad.l - pad.r)) * 20))))
        }}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={sy(t * yMax)} y2={sy(t * yMax)} stroke="rgba(255,255,255,0.06)" />
            <text x={pad.l - 6} y={sy(t * yMax) + 3} textAnchor="end" fontSize="9" fill="rgba(255,255,255,0.35)">{money(t * yMax)}</text>
            <text x={sx(t * xMax)} y={H - 8} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.35)">{qty(Math.round(t * xMax))}</text>
          </g>
        ))}
        {series.map((s, i) => (
          <polyline key={s.name} fill="none" stroke={SERIES_COLORS[i % SERIES_COLORS.length]} strokeWidth="1.8" strokeLinejoin="round" points={s.points.map((p) => `${sx(p[0])},${sy(p[1])}`).join(' ')} />
        ))}
        {hx != null && <line x1={sx(hx)} x2={sx(hx)} y1={pad.t} y2={H - pad.b} stroke="rgba(255,255,255,0.18)" strokeDasharray="3 3" />}
        {hx != null && series.map((s, i) => {
          const p = s.points.reduce((best, q) => (Math.abs(q[0] - hx) < Math.abs(best[0] - hx) ? q : best), s.points[0])
          return p && Math.abs(p[0] - hx) <= xMax / 20 ? <circle key={s.name} cx={sx(p[0])} cy={sy(p[1])} r="3" fill={SERIES_COLORS[i % SERIES_COLORS.length]} /> : null
        })}
      </svg>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-white/50">
        {series.map((s, i) => {
          const p = hx == null ? null : s.points.find((q) => Math.abs(q[0] - hx) <= xMax / 40)
          return (
            <span key={s.name} className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 rounded-full" style={{ background: SERIES_COLORS[i % SERIES_COLORS.length] }} />
              {s.name}
              {p && <span className="font-mono text-white/80">{money(p[1])}</span>}
            </span>
          )
        })}
        {(x_label || y_label) && <span className="ml-auto text-white/30">{[y_label, x_label].filter(Boolean).join(' by ')}</span>}
      </div>
    </figure>
  )
}

function EndpointBlock({ endpoint: e }: { endpoint: Endpoint }) {
  const docs = `/docs/mail/api`
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-white/[0.08]">
      <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
        <MethodBadge method={e.method} />
        <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-white">{e.path}</code>
        <Link href={docs} className="inline-flex shrink-0 items-center gap-1 text-[11px] text-white/45 hover:text-white">
          API reference <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      {e.summary && <p className="border-b border-white/[0.05] px-3 py-2 text-[12.5px] text-white/60">{e.summary}</p>}
      {e.params.length > 0 && (
        <div className="divide-y divide-white/[0.05]">
          {e.params.map((p) => (
            <div key={p.in + p.name} className="px-3 py-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <code className="font-mono text-[12px] text-white">{p.name}</code>
                {p.type && <span className="font-mono text-[10.5px] text-white/40">{p.type}</span>}
                <span className="rounded bg-white/[0.05] px-1 font-mono text-[9.5px] text-white/40">{p.in}</span>
                {p.required && <span className="rounded bg-accent/15 px-1 font-mono text-[9.5px] text-accent-text">required</span>}
              </div>
              {p.description && <p className="mt-0.5 text-[12px] leading-5 text-white/50">{p.description}</p>}
            </div>
          ))}
        </div>
      )}
      {e.example && (
        <div className="border-t border-white/[0.06] px-1 pb-1">
          <CodeBlock code={e.example} language="json" title="Example body" />
        </div>
      )}
      {e.responses.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-t border-white/[0.06] px-3 py-2">
          {e.responses.map((r) => (
            <span key={r} className={cn('rounded-md px-1.5 py-0.5 font-mono text-[10.5px]', r.startsWith('2') ? 'bg-emerald-400/10 text-emerald-300' : 'bg-white/[0.05] text-white/50')}>
              {r}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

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

function DnsBlock({ domain, rows }: { domain: string; rows: DnsRow[] }) {
  const tone = { ok: 'bg-emerald-400/10 text-emerald-300', missing: 'bg-red-400/10 text-red-300', warn: 'bg-amber-400/10 text-amber-200', info: 'bg-white/[0.06] text-white/50' }
  const word = { ok: 'Found', missing: 'Missing', warn: 'Fix', info: 'Dashboard' }
  const fixes = rows.filter((r) => r.state === 'missing' || r.state === 'warn').length
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-white/[0.08]">
      <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
        <span className={cn('h-2 w-2 rounded-full', fixes ? 'bg-amber-400' : 'bg-emerald-400')} />
        <span className="font-mono text-[12.5px] text-white">{domain}</span>
        <span className="ml-auto text-[11px] text-white/45">{fixes ? `${fixes} to fix` : 'SPF and DMARC look right'}</span>
      </div>
      {rows.map((r) => (
        <div key={r.record + r.name} className="border-b border-white/[0.05] px-3 py-2 last:border-0">
          <div className="flex items-center gap-2">
            <span className="w-[66px] shrink-0 font-mono text-[10.5px] text-white/45">{r.record}</span>
            <code className="min-w-0 flex-1 truncate font-mono text-[12px] text-white/85">{r.name}</code>
            <span className={cn('inline-flex h-5 shrink-0 items-center rounded-[5px] px-1.5 text-[10.5px] font-medium', tone[r.state])}>{word[r.state]}</span>
          </div>
          <p className="mt-1 pl-[74px] font-mono text-[11px] break-all text-white/45">{r.found ? r.found : r.expected}</p>
          {r.note && <p className="mt-0.5 pl-[74px] text-[11.5px] leading-5 text-white/55">{r.note}</p>}
        </div>
      ))}
      <a href="https://mail.forke.space/domains/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 border-t border-white/[0.06] px-3 py-1.5 text-[11px] text-white/45 hover:text-white">
        <CircleCheck className="h-3 w-3" /> Looked up live just now · open Domains to check DKIM <ArrowUpRight className="h-3 w-3" />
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
            return b.guide ? <GuideCode key={i} block={b} values={values} prefs={prefs} onPref={onPref} /> : <CodeBlock key={i} code={b.code} language={b.language} title={b.title} values={values} />
          case 'table':
            return <TableBlock key={i} columns={b.columns} rows={b.rows} caption={b.caption} cite={cite} />
          case 'steps':
            return <StepsBlock key={i} items={b.items} title={b.title} cite={cite} values={values} />
          case 'pricing':
            return <PricingBlock key={i} block={b} prefs={prefs} onPref={onPref} />
          case 'chart':
            return <ChartBlock key={i} {...b} />
          case 'endpoint':
            return <EndpointBlock key={i} endpoint={b.endpoint} />
          case 'status':
            return <StatusBlock key={i} status={b.status} />
          case 'dns_check':
            return <DnsBlock key={i} domain={b.domain} rows={b.dns} />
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
