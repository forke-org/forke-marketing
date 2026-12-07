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

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, Copy, CreditCard, FileText, Globe, KeyRound, Link2, Play, Plug, ShieldBan, Webhook, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { CodeBlock } from './AnswerBlocks'
import { Demo } from './demos'

/**
 * Extras drawn under an answer from what it cites and what was asked: the page's demo, buttons that open the
 * right dashboard page, and a card for connecting an AI app. All of it is decided here, in the browser, so it
 * costs nothing on top of the answer.
 */

export const MCP_URL = 'https://mail.forke.space/mcp'
const MAIL = 'https://mail.forke.space'

/* ----------------------------------------------------------------- action buttons */

export type Action = { label: string; href: string; icon: typeof Globe; external?: boolean }

const PAGE_ACTIONS: [RegExp, Action[]][] = [
  [/^mail\/(domains|dns-providers|deliverability)$/, [{ label: 'Add a domain', href: `${MAIL}/domains/`, icon: Globe, external: true }]],
  [/^mail\/(api-keys|quickstart|test-mode|send-with-[\w-]+|languages|sending)$/, [{ label: 'Create an API key', href: `${MAIL}/keys/`, icon: KeyRound, external: true }]],
  [/^mail\/(webhooks|events)$/, [{ label: 'Add a webhook', href: `${MAIL}/webhooks/`, icon: Webhook, external: true }]],
  [/^mail\/templates$/, [{ label: 'New template', href: `${MAIL}/templates/edit/`, icon: FileText, external: true }]],
  [/^mail\/suppressions$/, [{ label: 'Open suppressions', href: `${MAIL}/suppressions/`, icon: ShieldBan, external: true }]],
  [/^mail\/(limits-and-credits|index)$|forke-mail#pricing/, [{ label: 'Plans and billing', href: `${MAIL}/billing/`, icon: CreditCard, external: true }]],
  [/^agents\//, [{ label: 'Your connected apps', href: `${MAIL}/connectors/`, icon: Link2, external: true }]],
]

/** Dashboard buttons for the pages an answer cites, at most three. */
export function actionsFor(paths: string[]): Action[] {
  const out: Action[] = []
  for (const p of paths) {
    for (const [re, list] of PAGE_ACTIONS) {
      if (!re.test(p)) continue
      for (const a of list) if (!out.some((o) => o.href === a.href)) out.push(a)
    }
  }
  return out.slice(0, 3)
}

export function ActionRow({ actions }: { actions: Action[] }) {
  if (!actions.length) return null
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {actions.map((a) => (
        <a
          key={a.href}
          href={a.href}
          target={a.external ? '_blank' : undefined}
          rel={a.external ? 'noopener noreferrer' : undefined}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 text-[12px] text-white/80 transition-colors hover:border-accent/45 hover:bg-accent/[0.06] hover:text-white"
        >
          <a.icon className="h-3.5 w-3.5 text-accent-text" />
          {a.label}
          {a.external ? <ArrowUpRight className="h-3 w-3 text-white/35" /> : <ArrowRight className="h-3 w-3 text-white/35" />}
        </a>
      ))}
    </div>
  )
}

/* ----------------------------------------------------------------- connect an AI app */

const CONNECT_INTENT = /\b(mcp|connector|connect (?:it |forke mail )?(?:to |with )?(?:claude|chatgpt|cursor|vs ?code|windsurf|my (?:ai|agent|editor))|(?:claude|chatgpt|cursor|vs ?code|windsurf|claude code)\b.*\b(?:connect|add|set ?up|install|use)|(?:connect|add|set ?up|install|use)\b.*\b(?:claude|chatgpt|cursor|vs ?code|windsurf))/i

export function wantsConnect(question: string, paths: string[]) {
  return CONNECT_INTENT.test(question) || paths.some((p) => /^agents\/(quickstart|claude|claude-code|cursor|chatgpt|index)$/.test(p))
}

type Client = { id: string; label: string; kind: 'steps' | 'command' | 'json'; guide: string; body: string; lang?: string; file?: string; install?: string; steps?: string[] }

const b64 = (s: string) => (typeof window === 'undefined' ? '' : window.btoa(s))

function clients(): Client[] {
  return [
    {
      id: 'claude',
      label: 'Claude',
      kind: 'steps',
      guide: '/docs/agents/claude',
      body: MCP_URL,
      steps: ['Open Settings → Connectors and choose Add custom connector.', `Name it Forke Mail and paste ${MCP_URL}.`, 'Sign in to Forke Mail, pick a project and press Allow.'],
    },
    {
      id: 'chatgpt',
      label: 'ChatGPT',
      kind: 'steps',
      guide: '/docs/agents/chatgpt',
      body: MCP_URL,
      steps: ['Open Settings → Connectors (turn on developer mode if your plan asks for it).', `Choose Create, name it Forke Mail, use ${MCP_URL} with OAuth.`, 'Sign in, pick a project and press Allow.'],
    },
    { id: 'claude-code', label: 'Claude Code', kind: 'command', lang: 'bash', guide: '/docs/agents/claude-code', body: `claude mcp add --transport http forke-mail ${MCP_URL}` },
    {
      id: 'cursor',
      label: 'Cursor',
      kind: 'json',
      lang: 'json',
      file: '~/.cursor/mcp.json',
      guide: '/docs/agents/cursor',
      body: JSON.stringify({ mcpServers: { 'forke-mail': { url: MCP_URL } } }, null, 2),
      install: `cursor://anysphere.cursor-deeplink/mcp/install?name=forke-mail&config=${encodeURIComponent(b64(JSON.stringify({ url: MCP_URL })))}`,
    },
    {
      id: 'vscode',
      label: 'VS Code',
      kind: 'json',
      lang: 'json',
      file: '.vscode/mcp.json',
      guide: '/docs/agents/cursor',
      body: JSON.stringify({ servers: { 'forke-mail': { type: 'http', url: MCP_URL } } }, null, 2),
      install: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: 'forke-mail', type: 'http', url: MCP_URL }))}`,
    },
    { id: 'windsurf', label: 'Windsurf', kind: 'json', lang: 'json', file: '~/.codeium/windsurf/mcp_config.json', guide: '/docs/agents/cursor', body: JSON.stringify({ mcpServers: { 'forke-mail': { serverUrl: MCP_URL } } }, null, 2) },
  ]
}

const pickFor = (question: string, paths: string[]) => {
  const q = question.toLowerCase()
  if (/claude code/.test(q) || paths.includes('agents/claude-code')) return 'claude-code'
  if (/chatgpt/.test(q) || paths.includes('agents/chatgpt')) return 'chatgpt'
  if (/cursor/.test(q)) return 'cursor'
  if (/vs ?code/.test(q)) return 'vscode'
  if (/windsurf/.test(q)) return 'windsurf'
  return 'claude'
}

export function ConnectCard({ question, paths }: { question: string; paths: string[] }) {
  const all = clients()
  const [id, setId] = useState(() => pickFor(question, paths))
  const [copied, setCopied] = useState(false)
  const c = all.find((x) => x.id === id) ?? all[0]
  const copyUrl = () => {
    navigator.clipboard?.writeText(MCP_URL).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.015]">
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-3 py-2.5">
        <Plug className="h-3.5 w-3.5 text-accent-text" />
        <span className="text-[12.5px] font-medium text-white">Connect your AI app</span>
        <button type="button" onClick={copyUrl} className="ml-auto inline-flex h-7 items-center gap-1.5 rounded-md border border-white/[0.08] px-2 font-mono text-[10.5px] text-white/55 hover:text-white" title="Copy the MCP address">
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          mail.forke.space/mcp
        </button>
      </div>
      <div role="tablist" aria-label="AI app" className="docs-scroll-x flex gap-1 overflow-x-auto border-b border-white/[0.06] px-2 py-1.5">
        {all.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={x.id === id}
            onClick={() => setId(x.id)}
            className={cn('h-7 shrink-0 rounded-md px-2.5 text-[12px] transition-colors', x.id === id ? 'bg-white/[0.08] text-white' : 'text-white/45 hover:text-white/80')}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div className="px-3 py-2.5">
        {c.kind === 'steps' ? (
          <ol className="space-y-1.5">
            {c.steps!.map((s, i) => (
              <li key={i} className="flex gap-2.5 text-[12.5px] leading-5 text-white/75">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-white/[0.07] font-mono text-[9.5px] text-white/55">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        ) : (
          <>
            {c.file && <p className="mb-1 font-mono text-[10.5px] text-white/35">{c.file}</p>}
            <CodeBlock code={c.body} language={c.lang} />
          </>
        )}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {c.install && (
            <a href={c.install} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-accent bg-accent px-2.5 text-[12px] font-medium text-[#1a0a00] hover:bg-accent-hover">
              <Plug className="h-3.5 w-3.5" /> Add to {c.label}
            </a>
          )}
          <Link href={c.guide} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 text-[12px] text-white/75 hover:text-white">
            Full {c.label} guide <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- the page's demo */

export function DemoCard({ name, title, href }: { name: string; title: string; href: string }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.015]">
      <div className="flex items-center gap-2 px-3 py-2">
        <span className="grid h-5 w-5 place-items-center rounded-md bg-accent/15 text-accent-text">
          <Play className="h-2.5 w-2.5 fill-current" />
        </span>
        <span className="text-[12px] text-white/70">See it in action</span>
        <Link href={href} className="truncate text-[11px] text-white/35 hover:text-white">· {title}</Link>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Hide the demo' : 'Show the demo'} className="ml-auto grid h-6 w-6 place-items-center rounded-md text-white/35 hover:bg-white/[0.06] hover:text-white">
          {open ? <X className="h-3 w-3" /> : <Play className="h-3 w-3" />}
        </button>
      </div>
      {open && (
        <div className="px-2 pb-2">
          <Demo name={name} />
        </div>
      )}
    </div>
  )
}
