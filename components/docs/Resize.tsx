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

import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils/cn'

/**
 * Drag handles for the docs sidebar and the Ask AI panel, like an editor's split panes: drag to resize,
 * double-click to reset, arrow keys for keyboard users. Sizes are remembered on this device.
 */

export function useStoredNumber(key: string, fallback: number) {
  const [value, setValue] = useState(fallback)
  useEffect(() => {
    const saved = Number(localStorage.getItem(key))
    if (Number.isFinite(saved) && saved > 0) setValue(saved)
  }, [key])
  const save = useCallback(
    (v: number) => {
      setValue(v)
      try {
        localStorage.setItem(key, String(Math.round(v)))
      } catch {}
    },
    [key],
  )
  return [value, setValue, save] as const
}

export function useStoredFlag(key: string) {
  const [on, setOn] = useState(false)
  useEffect(() => setOn(localStorage.getItem(key) === '1'), [key])
  const set = useCallback(
    (v: boolean) => {
      setOn(v)
      try {
        localStorage.setItem(key, v ? '1' : '0')
      } catch {}
    },
    [key],
  )
  return [on, set] as const
}

export function useMinWidth(px: number) {
  const [match, setMatch] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${px}px)`)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [px])
  return match
}

/**
 * A vertical handle. `edge` says which side of its pane it sits on: a handle on a pane's left edge grows
 * the pane when dragged left. onDrag gets the unclamped width, so the parent can snap or collapse.
 */
export function ResizeHandle({
  edge,
  width,
  min,
  max,
  label,
  onDrag,
  onDone,
  onReset,
  className,
}: {
  edge: 'left' | 'right'
  width: number
  min: number
  max: number
  label: string
  onDrag: (w: number) => void
  onDone: (w: number) => void
  onReset: () => void
  className?: string
}) {
  const start = useRef<{ x: number; w: number; last: number } | null>(null)
  const [active, setActive] = useState(false)

  const end = () => {
    document.documentElement.classList.remove('docs-resizing')
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
    setActive(false)
  }
  useEffect(() => end, [])

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(width)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      title={`${label} · double-click to reset`}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = { x: e.clientX, w: width, last: width }
        document.documentElement.classList.add('docs-resizing')
        document.body.style.cursor = 'col-resize'
        document.body.style.userSelect = 'none'
        setActive(true)
      }}
      onPointerMove={(e) => {
        const s = start.current
        if (!s) return
        const dx = e.clientX - s.x
        s.last = edge === 'left' ? s.w - dx : s.w + dx
        onDrag(s.last)
      }}
      onPointerUp={() => {
        const s = start.current
        start.current = null
        end()
        if (s) onDone(s.last)
      }}
      onPointerCancel={() => {
        start.current = null
        end()
      }}
      onDoubleClick={onReset}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 64 : 24
        let next: number | null = null
        if (e.key === 'ArrowLeft') next = edge === 'left' ? width + step : width - step
        if (e.key === 'ArrowRight') next = edge === 'left' ? width - step : width + step
        if (e.key === 'Home') next = min
        if (e.key === 'End') next = max
        if (next == null) return
        e.preventDefault()
        onDone(Math.min(max, Math.max(min, next)))
      }}
      className={cn(
        'group absolute top-0 bottom-0 z-10 w-2.5 cursor-col-resize touch-none outline-none',
        edge === 'left' ? '-left-[5px]' : '-right-[5px]',
        className,
      )}
    >
      <span
        className={cn(
          'absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 transition-colors duration-150',
          active ? 'bg-accent' : 'bg-transparent group-hover:bg-accent/60 group-focus-visible:bg-accent',
        )}
      />
      <span
        className={cn(
          'absolute top-1/2 left-1/2 h-8 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-150',
          active ? 'bg-accent opacity-100' : 'bg-white/30 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
        )}
      />
    </div>
  )
}
