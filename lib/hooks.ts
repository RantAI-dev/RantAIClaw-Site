"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"

const REDUCE = "(prefers-reduced-motion: reduce)"

function subscribeReduce(cb: () => void) {
  const mq = window.matchMedia(REDUCE)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

/** True when the visitor asks for less motion. False on the server. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE).matches,
    () => false
  )
}

/**
 * Watches an element and reports whether it is on screen now (`visible`)
 * and whether it has ever been (`seen`). Also writes `data-seen` on the
 * element, so CSS can hold an entrance until then (`.cl-grow`). Before
 * hydration, and without JavaScript, there is no attribute, so every piece
 * is drawn in its final state.
 */
export function useSeen<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!el.dataset.seen) el.dataset.seen = "false"
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting)
        if (entry.isIntersecting) {
          el.dataset.seen = "true"
          setSeen(true)
        }
      },
      { threshold }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])

  return { ref, visible, seen }
}

/** Copies text and reports "idle" | "copied" | "failed" for two seconds. */
export function useCopy() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const copy = async (text: string) => {
    let ok = false
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      // Older Safari or an insecure origin: fall back to a hidden textarea.
      try {
        const ta = document.createElement("textarea")
        ta.value = text
        ta.setAttribute("readonly", "")
        ta.style.position = "fixed"
        ta.style.opacity = "0"
        document.body.appendChild(ta)
        ta.select()
        ok = document.execCommand("copy")
        ta.remove()
      } catch {
        ok = false
      }
    }
    setState(ok ? "copied" : "failed")
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState("idle"), 2000)
  }

  useEffect(() => () => clearTimeout(timer.current), [])
  return { state, copy }
}
