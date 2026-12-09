/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import Link from 'next/link'
import { ArrowLeft, ArrowRight, ChevronRight, KeyRound, Terminal, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { DocPage } from '@/lib/docs/load'
import { neighbours, tabFor } from '@/lib/docs/nav'
import { parse } from '@/lib/docs/markdown'
import { Blocks, Inline, codeTabs } from './Blocks'
import { CodeGroup } from './CodeGroup'
import { MethodBadge } from './DocsShell'
import { PageActions } from './PageActions'
import { Toc } from './Toc'

function Header({ page }: { page: DocPage }) {
  const tab = tabFor(page.path)
  const { group } = neighbours(page.path)
  return (
    <header className="mb-8">
      <div className="mb-3 flex items-center gap-1.5 text-[12.5px] text-white/40">
        <span className="text-accent/90">{tab.title}</span>
        {group ? (
          <>
            <ChevronRight className="h-3 w-3" />
            <span>{group}</span>
          </>
        ) : null}
      </div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="text-[30px] leading-[1.15] font-semibold tracking-[-0.03em] text-white sm:text-[34px]">{page.meta.title}</h1>
        <PageActions path={page.path} />
      </div>
      {page.meta.description ? <p className="mt-3 max-w-[680px] text-[16.5px] leading-relaxed text-white/55">{page.meta.description}</p> : null}
    </header>
  )
}

function PrevNext({ path, updated }: { path: string; updated?: string }) {
  const { prev, next } = neighbours(path)
  return (
    <footer className="mt-16 border-t border-white/[0.06] pt-8">
      <div className="grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link href={`/docs/${prev.path}`} className="group rounded-xl border border-white/[0.07] px-4 py-3.5 transition-colors hover:border-white/[0.14] hover:bg-white/[0.02]">
            <span className="flex items-center gap-1.5 text-[12px] text-white/40"><ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />Previous</span>
            <span className="mt-1 block text-[14px] font-medium text-white/90">{prev.title}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/docs/${next.path}`} className="group rounded-xl border border-white/[0.07] px-4 py-3.5 text-right transition-colors hover:border-white/[0.14] hover:bg-white/[0.02]">
            <span className="flex items-center justify-end gap-1.5 text-[12px] text-white/40">Next<ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" /></span>
            <span className="mt-1 block text-[14px] font-medium text-white/90">{next.title}</span>
          </Link>
        ) : null}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-[12px] text-white/30">
        <span>{updated ? `Last updated ${new Date(updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}</span>
        <span>
          Questions? <a href="mailto:support@forke.space" className="text-white/55 hover:text-white">support@forke.space</a>
        </span>
      </div>
    </footer>
  )
}

export async function ArticleView({ page }: { page: DocPage }) {
  return (
    <div className="flex">
      <article className="min-w-0 flex-1 px-5 pt-10 pb-24 sm:px-10 @4xl/docs:px-14">
        <div className="mx-auto max-w-[760px]">
          <Header page={page} />
          {page.toc.length > 2 ? (
            <details className="group/t mb-8 rounded-xl border border-white/[0.07] bg-white/[0.015] @4xl/docs:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[13.5px] font-medium text-white/75 select-none">
                On this page
                <ChevronRight className="h-4 w-4 text-white/35 transition-transform group-open/t:rotate-90" />
              </summary>
              <ul className="border-t border-white/[0.06] px-4 py-2.5">
                {page.toc.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className={cn('block py-1.5 text-[13.5px] text-white/50 hover:text-white', t.depth === 3 && 'pl-4')}>{t.text}</a>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
          <div className="docs-prose">
            <Blocks blocks={page.blocks} />
          </div>
          <PrevNext path={page.path} updated={page.updated} />
        </div>
      </article>
      <aside className="docs-scroll sticky top-[100px] hidden h-[calc(100vh-100px)] w-[240px] shrink-0 overflow-y-auto py-10 pr-6 @4xl/docs:block">
        <Toc items={page.toc} />
        <div className="mt-8 rounded-xl border border-white/[0.06] bg-white/[0.015] p-3.5 text-[12px] leading-relaxed text-white/45">
          <span className="font-medium text-white/70">Using an AI agent?</span> Every page is also plain markdown: add <code className="docs-inline-code">.md</code> to the address, or read <a href="/docs/llms.txt" className="docs-link">llms.txt</a>.
        </div>
      </aside>
    </div>
  )
}
