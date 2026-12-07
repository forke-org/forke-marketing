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

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, Menu, MessagesSquare, PanelLeftClose, PanelLeftOpen, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { TABS, tabFor, type Tab } from '@/lib/docs/nav'
import type { SearchEntry } from '@/lib/docs/load'
import { DocIcon } from './Icon'
import { hasLogo } from './LangLogo'
import { SearchDialog } from './SearchDialog'
import { Assistant, useAssistantAvailable } from './Assistant'
import { useSession } from 'next-auth/react'
import { SelectionAsk } from './SelectionAsk'
import { ResizeHandle, useMinWidth, useStoredFlag, useStoredNumber } from './Resize'
import { dashboardUrl, useSiteOpen } from '@/components/landing/useWaitlisterView'

const pathOf = (pathname: string) => pathname.replace(/^\/docs\/?/, '').replace(/\/$/, '')
const href = (p: string) => (p ? `/docs/${p}` : '/docs')

export const METHOD_TONE: Record<string, string> = {
  GET: 'text-emerald-300 bg-emerald-400/10',
  POST: 'text-sky-300 bg-sky-400/10',
  PUT: 'text-amber-200 bg-amber-400/10',
  PATCH: 'text-violet-300 bg-violet-400/10',
  DELETE: 'text-red-300 bg-red-400/10',
}

export function MethodBadge({ method, className }: { method: string; className?: string }) {
  return <span className={cn('inline-flex w-[42px] shrink-0 justify-center rounded px-1 py-px font-mono text-[9.5px] font-semibold tracking-wide', METHOD_TONE[method], className)}>{method === 'DELETE' ? 'DEL' : method}</span>
}

const NAV = { def: 272, min: 208, max: 400, snap: 160 }
const ASK = { def: 460, min: 360, max: 880 }
/** The widest the panel may get while leaving the page readable. */
const askMax = () => (typeof window === 'undefined' ? ASK.max : Math.max(ASK.min, Math.min(ASK.max, window.innerWidth - 600)))

export default function DocsShell({ index, children }: { index: SearchEntry[]; children: React.ReactNode }) {
  const pathname = usePathname()
  const current = pathOf(pathname)
  const tab = tabFor(current)
  const [drawer, setDrawer] = useState(false)
  const [search, setSearch] = useState(false)
  const [assistant, setAssistant] = useState(false)
  const [question, setQuestion] = useState<string | null>(null)
  const canAsk = useAssistantAvailable()
  const consumed = useCallback(() => setQuestion(null), [])
  const wide = useMinWidth(1024)
  const [navW, setNavW, saveNavW] = useStoredNumber('forke-docs-nav-w', NAV.def)
  const [navHidden, setNavHidden] = useStoredFlag('forke-docs-nav-hidden')
  const [askW, setAskW, saveAskW] = useStoredNumber('forke-docs-ask-w', ASK.def)
  // on wide screens the panel sits beside the page and the page makes room for it
  const docked = canAsk && assistant && wide
  const dockW = Math.min(askW, askMax())

  useEffect(() => setDrawer(false), [pathname])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch((s) => !s)
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'i' && canAsk) {
        e.preventDefault()
        setSearch(false)
        setAssistant((a) => !a)
      } else if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault()
        setSearch(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [canAsk])
  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawer])

  return (
    <div className="docs-root min-h-screen bg-[#121111] font-sans text-white selection:bg-accent selection:text-black">
      <header className="docs-dock fixed inset-x-0 top-0 z-40 border-b border-white/[0.06] bg-[#121111]/85 backdrop-blur-xl transition-[right] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]" style={{ right: docked ? dockW : 0 }}>
        <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-4 px-4 pt-2 sm:px-6">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="-ml-1 flex h-9 w-9 items-center justify-center rounded-lg text-white/60 hover:bg-white/[0.05] hover:text-white lg:hidden">
            <Menu className="h-[18px] w-[18px]" />
          </button>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-[19px] font-semibold tracking-[-0.04em] text-white transition-opacity hover:opacity-80" aria-label="Forke home">
              forke<span className="text-accent">*</span>
            </Link>
            <span aria-hidden className="h-4 w-px bg-white/[0.14]" />
            <Link href="/docs" className="text-[14px] font-medium text-white/80 hover:text-white">Docs</Link>
          </div>
          <button onClick={() => setSearch(true)} className="mx-auto hidden h-9 w-full max-w-[420px] items-center gap-2.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 text-[13px] text-white/40 transition-colors hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white/60 md:flex">
            <Search className="h-3.5 w-3.5" />
            <span>Search or ask the docs…</span>
          </button>
          <div className="ml-auto flex items-center gap-1.5 md:ml-0">
            {canAsk && (
              <button
                onClick={() => setAssistant((a) => !a)}
                aria-label="Ask AI"
                aria-expanded={assistant}
                className={cn(
                  'flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-[13px] transition-colors',
                  assistant ? 'border-accent/40 bg-accent/10 text-accent-text' : 'border-white/[0.1] text-white/70 hover:border-white/[0.18] hover:text-white',
                )}
              >
                <MessagesSquare className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Ask AI</span>
              </button>
            )}
            <button onClick={() => setSearch(true)} aria-label="Search" className="flex h-9 w-9 items-center justify-center rounded-lg text-white/60 hover:bg-white/[0.05] md:hidden">
              <Search className="h-4 w-4" />
            </button>
            <AccountButton mail={tab.id === 'mail' || tab.id === 'api' || tab.id === 'agents'} />
          </div>
        </div>
        <nav aria-label="Products" className="docs-scroll-x mx-auto hidden h-10 max-w-[1500px] items-end gap-1 overflow-x-auto px-4 sm:px-6 md:flex">
          {TABS.map((t) => (
            <TabLink key={t.id} tab={t} active={t.id === tab.id} />
          ))}
        </nav>
      </header>

      <div className="docs-dock transition-[padding] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]" style={{ paddingRight: docked ? dockW : 0 }}>
        <div className="mx-auto flex max-w-[1500px] pt-16 md:pt-[104px]">
          {tab.groups.length ? (
            navHidden ? (
              <div className="sticky top-[104px] hidden h-[calc(100vh-104px)] w-12 shrink-0 justify-center border-r border-white/[0.05] pt-5 lg:flex">
                <button type="button" onClick={() => setNavHidden(false)} aria-label="Show the sidebar" title="Show the sidebar" className="grid h-8 w-8 place-items-center rounded-lg text-white/45 hover:bg-white/[0.05] hover:text-white">
                  <PanelLeftOpen className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="docs-dock sticky top-[104px] hidden h-[calc(100vh-104px)] shrink-0 lg:block" style={{ width: navW }}>
                <aside className="docs-scroll h-full overflow-y-auto border-r border-white/[0.05] px-3 pt-6 pb-16">
                  <button type="button" onClick={() => setNavHidden(true)} aria-label="Hide the sidebar" title="Hide the sidebar" className="float-right -mt-1 -mr-1 grid h-7 w-7 place-items-center rounded-md text-white/30 hover:bg-white/[0.05] hover:text-white">
                    <PanelLeftClose className="h-3.5 w-3.5" />
                  </button>
                  <SidebarNav tab={tab} current={current} />
                </aside>
                <ResizeHandle
                  edge="right"
                  width={navW}
                  min={NAV.min}
                  max={NAV.max}
                  label="Resize the sidebar"
                  onDrag={(w) => setNavW(Math.min(NAV.max, Math.max(NAV.min, w)))}
                  onDone={(w) => {
                    if (w < NAV.snap) {
                      setNavHidden(true)
                      saveNavW(NAV.def)
                    } else saveNavW(Math.min(NAV.max, Math.max(NAV.min, w)))
                  }}
                  onReset={() => saveNavW(NAV.def)}
                />
              </div>
            )
          ) : null}
          <div className="@container/docs min-w-0 flex-1">{children}</div>
        </div>
      </div>

      <div className={cn('fixed inset-0 z-50 lg:hidden', drawer ? 'pointer-events-auto' : 'pointer-events-none')} aria-hidden={!drawer}>
        <div onClick={() => setDrawer(false)} className={cn('absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300', drawer ? 'opacity-100' : 'opacity-0')} />
        <div className={cn('docs-scroll absolute inset-y-0 left-0 flex w-[300px] max-w-[85vw] flex-col overflow-y-auto border-r border-white/[0.08] bg-[#121111] transition-transform duration-300 ease-out', drawer ? 'translate-x-0' : '-translate-x-full')}>
          <div className="flex h-14 items-center justify-between border-b border-white/[0.06] px-4">
            <span className="text-[15px] font-medium">Docs</span>
            <button onClick={() => setDrawer(false)} aria-label="Close menu" className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 hover:bg-white/[0.05]">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5 border-b border-white/[0.06] p-3">
            {TABS.map((t) => (
              <Link key={t.id} href={href(t.root)} className={cn('flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px]', t.id === tab.id ? 'bg-white/[0.07] text-white' : 'text-white/55')}>
                {t.title}
              </Link>
            ))}
          </div>
          <div className="px-3 pt-4 pb-10">
            <SidebarNav tab={tab} current={current} />
          </div>
        </div>
      </div>

      <SearchDialog
        open={search}
        onClose={() => setSearch(false)}
        index={index}
        onAsk={
          canAsk
            ? (q) => {
                setSearch(false)
                setQuestion(q)
                setAssistant(true)
              }
            : undefined
        }
      />
      {canAsk && (
        <SelectionAsk
          onAsk={(q) => {
            setQuestion(q)
            setAssistant(true)
          }}
        />
      )}
      {canAsk && (
        <Assistant
          open={assistant}
          onClose={() => setAssistant(false)}
          index={index}
          page={current}
          tab={tab.id}
          pending={question}
          onConsumed={consumed}
          dock={
            wide
              ? {
                  width: dockW,
                  handle: (
                    <ResizeHandle
                      edge="left"
                      width={dockW}
                      min={ASK.min}
                      max={askMax()}
                      label="Resize Ask AI"
                      onDrag={(w) => setAskW(Math.min(askMax(), Math.max(ASK.min, w)))}
                      onDone={(w) => saveAskW(Math.min(askMax(), Math.max(ASK.min, w)))}
                      onReset={() => saveAskW(ASK.def)}
                    />
                  ),
                  wide: dockW >= 640,
                  toggleWide: () => saveAskW(dockW >= 640 ? ASK.def : Math.min(askMax(), 720)),
                }
              : undefined
          }
        />
      )}
    </div>
  )
}

/**
 * The header's account button, with the main site's rules: signed in gets Dashboard; while the
 * waitlist is on (and the visitor hasn't unlocked the site at /checkout) it is Join the waitlist;
 * once the site is open it is Sign in.
 */
function AccountButton({ mail }: { mail: boolean }) {
  const { data: session } = useSession()
  const open = useSiteOpen()
  const box = 'flex h-8 shrink-0 items-center gap-1 rounded-lg border px-3 text-[13px] font-medium leading-none transition-colors'
  if (session?.user) {
    return (
      <a href={mail ? 'https://mail.forke.space/' : `${dashboardUrl()}/dashboard`} className={cn(box, 'border-white/[0.1] bg-white text-black hover:opacity-90')}>
        Dashboard <ArrowUpRight className="h-3.5 w-3.5" />
      </a>
    )
  }
  if (open) {
    return (
      <Link href="/signin" className={cn(box, 'border-white/[0.1] bg-white text-black hover:opacity-90')}>
        Sign in
      </Link>
    )
  }
  return (
    <Link href="/waitlist" data-track-cta="join-waitlist" className={cn(box, 'border-transparent bg-accent text-[#1a0a00] shadow-[0_1px_0_rgba(255,255,255,0.25)_inset] hover:bg-accent-hover')}>
      Join the waitlist
    </Link>
  )
}

function TabLink({ tab, active }: { tab: Tab; active: boolean }) {
  return (
    <Link href={href(tab.root)} className={cn('group relative flex h-full shrink-0 items-center px-3 text-[13.5px] transition-colors', active ? 'text-white' : 'text-white/45 hover:text-white/80')}>
      {tab.title}
      <span className={cn('absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-accent transition-opacity', active ? 'opacity-100' : 'opacity-0')} />
    </Link>
  )
}

function SidebarNav({ tab, current }: { tab: Tab; current: string }) {
  return (
    <nav aria-label={`${tab.title} pages`} className="space-y-6">
      {tab.groups.map((g) => (
        <div key={g.title}>
          <p className="mb-1.5 px-3 text-[11.5px] font-medium tracking-[0.01em] text-white/35">{g.title}</p>
          <ul className="space-y-px">
            {g.items.map((item) => {
              const active = item.path === current
              const isApi = Boolean(item.badge)
              return (
                <li key={item.path}>
                  <Link
                    href={href(item.path)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group flex items-center gap-2.5 rounded-lg px-3 py-[7px] text-[13.5px] transition-colors',
                      active ? 'bg-white/[0.06] font-medium text-white' : 'text-white/55 hover:bg-white/[0.03] hover:text-white/90',
                    )}
                  >
                    {isApi ? <MethodBadge method={item.badge!} /> : item.icon && hasLogo(item.icon) ? <DocIcon name={item.icon} className="h-[15px] w-[15px] shrink-0" /> : null}
                    <span className="truncate">{item.title}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
