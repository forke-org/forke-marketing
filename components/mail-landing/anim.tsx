/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

'use client'

import { useEffect, useRef, useState } from 'react'

/** True while the element is on screen; unlike useInView it turns off again, so loops pause off-screen. */
export function useVisible<T extends Element>(margin = '80px') {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [margin])
  return [ref, visible] as const
}

/**
 * Milliseconds into a repeating loop of `length` ms, ticking about 30 times a second while `active`.
 * With reduced motion it parks at `still` so the demo shows a finished state instead of moving.
 */
export function useLoop(length: number, active: boolean, still = length * 0.7) {
  const [t, setT] = useState(0)
  const start = useRef<number | null>(null)
  const paused = useRef(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setT(still)
      return
    }
    if (!active) return
    let raf = 0
    let last = 0
    const now = performance.now()
    start.current = now - paused.current
    const tick = (ts: number) => {
      raf = requestAnimationFrame(tick)
      if (ts - last < 33) return
      last = ts
      const elapsed = ts - (start.current ?? ts)
      paused.current = elapsed
      setT(elapsed % length)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, length, still])
  return t
}

/** 0 before `a`, 1 after `b`, eased in between. */
export function ramp(t: number, a: number, b: number) {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}

/** Shown from `a` to `b` (ms), with a short fade either side. */
export function windowed(t: number, a: number, b: number, fade = 250) {
  return Math.min(ramp(t, a, a + fade), 1 - ramp(t, b - fade, b))
}

/** First `n` characters of `text`, typed at `cps` characters a second from time `from`. */
export function typed(text: string, t: number, from: number, cps = 40) {
  const n = Math.max(0, Math.floor(((t - from) / 1000) * cps))
  return text.slice(0, n)
}
