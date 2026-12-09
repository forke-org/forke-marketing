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

import dynamic from 'next/dynamic'

/** Demos by name, loaded only on the pages that use them. Markdown: ::demo{name="cli"} */

const placeholder = () => <div className="docs aspect-[760/420] w-full rounded-2xl border border-white/[0.08] bg-[#121111]" />
const forke = (k: keyof typeof import('./forke')) => dynamic(() => import('./forke').then((m) => m[k] as React.ComponentType), { loading: placeholder })

const DEMOS: Record<string, React.ComponentType> = {
  claim: forke('ClaimDemo'),
  pipeline: forke('PipelineDemo'),
  payout: forke('PayoutDemo'),
}

export function Demo({ name }: { name: string }) {
  const D = DEMOS[name]
  return D ? <D /> : null
}
