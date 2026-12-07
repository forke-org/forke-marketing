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

import { useEffect, useState } from 'react'
import { MessagesSquare } from 'lucide-react'

/** Select text in a docs article and a small "Ask AI" button appears above it, like an editor's inline chat. */
export function SelectionAsk({ onAsk }: { onAsk: (question: string) => void }) {
  const [spot, setSpot] = useState<{ x: number; y: number; text: string } | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const read = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const sel = window.getSelection()
        const text = sel?.toString().replace(/\s+/g, ' ').trim() ?? ''
        if (!sel || sel.isCollapsed || text.length < 6 || text.length > 800) return setSpot(null)
        const node = sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement
        if (!node?.closest('article') || node.closest('input, textarea, [contenteditable]')) return setSpot(null)
        const r = sel.getRangeAt(0).getBoundingClientRect()
        if (!r.width) return setSpot(null)
        setSpot({ x: Math.min(window.innerWidth - 70, Math.max(70, r.left + r.width / 2)), y: Math.max(112, r.top - 8), text })
      }, 120)
    }
    const hide = () => setSpot(null)
    document.addEventListener('selectionchange', read)
    window.addEventListener('scroll', hide, { passive: true })
    return () => {
      clearTimeout(timer)
      document.removeEventListener('selectionchange', read)
      window.removeEventListener('scroll', hide)
    }
  }, [])

  if (!spot) return null
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        onAsk(`Explain this part of the docs: "${spot.text.slice(0, 600)}"`)
        window.getSelection()?.removeAllRanges()
        setSpot(null)
      }}
      className="fixed z-[45] inline-flex h-8 -translate-x-1/2 -translate-y-full animate-[docs-in_0.15s_ease-out] items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#1c1b1a] px-2.5 text-[12px] font-medium text-white shadow-[0_12px_30px_-8px_rgba(0,0,0,0.8)] hover:border-accent/50"
      style={{ left: spot.x, top: spot.y }}
    >
      <MessagesSquare className="h-3.5 w-3.5 text-accent-text" /> Ask AI
    </button>
  )
}
