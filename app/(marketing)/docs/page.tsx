/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { TABS } from '@/lib/docs/nav'

export const metadata: Metadata = {
  title: { absolute: 'Forke Docs' },
  description: 'Learn how to claim tasks, submit pull requests and post work on Forke.',
  alternates: { canonical: '/docs' },
}

export default function DocsHome() {
  const marketplace = TABS.find((tab) => tab.id === 'forke')
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 sm:px-10">
      <section className="border-b border-white/10 pt-20 pb-14">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Forke docs</h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-white/60">
          Learn how to claim tasks, submit pull requests, and post work for developers.
        </p>
        <Link href="/docs/forke" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white hover:text-accent">
          Get started <ArrowRight className="size-4" />
        </Link>
      </section>
      <nav aria-label="Documentation guides" className="grid gap-x-10 gap-y-8 pt-10 sm:grid-cols-2 xl:grid-cols-3">
        {marketplace?.groups.map(({ title, items }) => (
          <section key={title}>
            <h2 className="font-medium">{title}</h2>
            <ul className="mt-2 space-y-2">
              {items.map(({ path, title }) => (
                <li key={path}><Link href={`/docs/${path}`} className="text-sm text-white/60 hover:text-white">{title}</Link></li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </div>
  )
}
