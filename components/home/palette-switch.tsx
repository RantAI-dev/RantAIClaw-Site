"use client"

import { useEffect, useRef, useState } from "react"

import { PALETTE_STORAGE_KEY, PALETTE_THEME_COLOR, type Palette } from "@/lib/preview"
import { cn } from "@/lib/utils"

/**
 * PREVIEW_PALETTE_SWITCH (lib/preview.ts): a corner switch between the blue
 * and the clay palette, for the owner's review only. A two-option radio
 * group: arrow keys move and pick, as in any segmented control.
 */
const OPTIONS: { id: Palette; label: string; swatch: string }[] = [
  { id: "blue", label: "Biru", swatch: "#5cb6f9" },
  { id: "clay", label: "Tanah liat", swatch: "#b4532a" },
]

function apply(p: Palette) {
  const root = document.documentElement
  root.setAttribute("data-palette", p)
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", PALETTE_THEME_COLOR[p])
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, p)
  } catch {}
  // Keep a shared link honest: if the URL names a palette, it names this one.
  try {
    const url = new URL(window.location.href)
    if (url.searchParams.has("palette")) {
      url.searchParams.set("palette", p)
      window.history.replaceState(window.history.state, "", url)
    }
  } catch {}
}

export function PaletteSwitch() {
  const [palette, setPalette] = useState<Palette | null>(null)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    const p: Palette = document.documentElement.getAttribute("data-palette") === "blue" ? "blue" : "clay"
    setPalette(p)
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", PALETTE_THEME_COLOR[p])
  }, [])

  const pick = (p: Palette, focus = false) => {
    setPalette(p)
    apply(p)
    if (focus) refs.current[OPTIONS.findIndex((o) => o.id === p)]?.focus()
  }

  const current = palette ?? "clay"
  const index = OPTIONS.findIndex((o) => o.id === current)

  return (
    <div
      role="radiogroup"
      aria-label="Palet warna (pratinjau)"
      className={cn(
        "fixed bottom-4 left-4 z-[70] flex rounded-full bg-white/85 p-1 text-[13px] font-medium text-fg shadow-[0_10px_30px_-12px_color-mix(in_srgb,var(--color-shade)_40%,transparent),0_0_0_0.5px_color-mix(in_srgb,var(--color-fg)_14%,transparent)] backdrop-blur-xl transition-opacity duration-200",
        palette ? "opacity-100" : "opacity-0"
      )}
      onKeyDown={(e) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return
        e.preventDefault()
        const next = e.key === "Home" ? 0 : e.key === "End" ? OPTIONS.length - 1 : (index + (e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1) + OPTIONS.length) % OPTIONS.length
        pick(OPTIONS[next].id, true)
      }}
    >
      {OPTIONS.map((o, i) => {
        const on = o.id === current
        return (
          <button
            key={o.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => pick(o.id)}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full px-3 whitespace-nowrap transition-[background-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] outline-offset-1 active:scale-[0.97]",
              on ? "bg-fg/[0.08] text-fg" : "text-fg/60 hover:bg-fg/[0.04] hover:text-fg"
            )}
          >
            <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: o.swatch }} />
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
