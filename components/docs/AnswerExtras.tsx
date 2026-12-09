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
import { Play, X } from 'lucide-react'
import { Demo } from './demos'

/**
 * Extras drawn under an answer from what it cites and what was asked: the page's demo, buttons that open the
 * right dashboard page, and a card for connecting an AI app. All of it is decided here, in the browser, so it
 * costs nothing on top of the answer.
 */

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
