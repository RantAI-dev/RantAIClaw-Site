"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/lib/hooks"
import { AppIcon, type AppId } from "@/components/home/app-icon"

/**
 * A dock that behaves like the macOS one: frosted glass with a thin light
 * rim; icons magnify around the pointer with a smooth falloff (the dock
 * widens to make room, everything grows up from one baseline, and the shelf
 * keeps its height, so magnified icons rise out of it); the app's
 * name shows above the hovered or focused icon; open apps have a small dot;
 * a press darkens the icon; launching a closed app bounces it. Magnification
 * is for a mouse only (touch and pen are ignored), runs on CSS variables written in rAF (no React
 * renders), and is off under reduced motion, as is the bounce.
 */

export type DockItem = {
  key: string
  name: string
  app: AppId
  running: boolean
  onClick: () => void
  /** Bumps when the app is launched from closed, to play the bounce. */
  bounce?: number
}

const BASE = 48 // icon size at rest, px
const GAP = 6 // gap between icons, px
const MAX = 1.65 // scale of the icon under the pointer
const RANGE = BASE * 2.6 // how far the falloff reaches, px

export function MacDock({ items, refFor }: { items: DockItem[]; refFor?: (key: string, el: HTMLButtonElement | null) => void }) {
  const dockRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const dock = dockRef.current
    if (!dock || reduce) return
    const buttons = [...dock.querySelectorAll<HTMLElement>("[data-dock-item]")]
    let px: number | null = null
    let frame = 0
    const apply = () => {
      frame = 0
      // Distances are measured to each icon's resting place, so the dock
      // does not chase its own growth.
      const parent = dock.parentElement?.getBoundingClientRect()
      const centre = parent ? parent.left + parent.width / 2 : 0
      const n = buttons.length
      const scales = buttons.map((_, i) => {
        if (px === null) return 1
        const rest = centre + (i - (n - 1) / 2) * (BASE + GAP)
        const d = Math.abs(px - rest)
        return d < RANGE ? 1 + ((MAX - 1) * (Math.cos((Math.PI * d) / RANGE) + 1)) / 2 : 1
      })
      buttons.forEach((b, i) => b.style.setProperty("--s", scales[i].toFixed(3)))
      // Keep the icon under the pointer under the pointer, as macOS does: the
      // dock is centred, so growing would push the outer icons away from the
      // cursor (and a click would land on the neighbour or the gap). Shift the
      // grown dock so the pointer's spot in it stays where it was at rest.
      let shift = 0
      if (px !== null) {
        const restLeft = centre - (n * BASE + (n - 1) * GAP) / 2
        let u = px - restLeft // pointer offset along the resting row
        let grown = 0 // the same spot along the grown row
        for (let i = 0; i < n; i++) {
          const cell = i < n - 1 ? BASE + GAP : BASE
          if (u <= cell || i === n - 1) {
            grown += Math.min(Math.max(u, 0), BASE) * scales[i] + Math.max(u - BASE, 0)
            break
          }
          grown += BASE * scales[i] + GAP
          u -= cell
        }
        const grownWidth = scales.reduce((a, s) => a + BASE * s, 0) + (n - 1) * GAP
        shift = px - grown - (centre - grownWidth / 2)
      }
      dock.style.setProperty("--dock-shift", `${shift.toFixed(1)}px`)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      px = e.clientX
      dock.dataset.mag = "on"
      if (!frame) frame = requestAnimationFrame(apply)
    }
    const leave = () => {
      px = null
      dock.dataset.mag = "off"
      if (!frame) frame = requestAnimationFrame(apply)
    }
    dock.addEventListener("pointermove", move)
    dock.addEventListener("pointerleave", leave)
    return () => {
      cancelAnimationFrame(frame)
      dock.removeEventListener("pointermove", move)
      dock.removeEventListener("pointerleave", leave)
      buttons.forEach((b) => b.style.removeProperty("--s"))
      dock.style.removeProperty("--dock-shift")
    }
  }, [reduce, items.length])

  return (
    <div
      ref={dockRef}
      role="toolbar"
      aria-label="Dock"
      className="cl-dock flex items-end rounded-[22px] bg-white/[0.26] px-[7px] pt-[7px] pb-[3px] shadow-[0_14px_34px_-14px_color-mix(in_srgb,var(--color-shade)_45%,transparent),inset_0_0_0_0.5px_rgb(255_255_255/0.55),0_0_0_0.5px_color-mix(in_srgb,var(--color-shade)_14%,transparent)] backdrop-blur-2xl backdrop-saturate-150"
      style={{ gap: GAP }}
    >
      {items.map((it) => (
        <button
          key={it.key}
          ref={(el) => refFor?.(it.key, el)}
          type="button"
          data-dock-item
          onClick={it.onClick}
          aria-label={it.running ? `${it.name}, open` : it.name}
          className="group relative flex flex-col items-center justify-end outline-none"
          // The shelf keeps its resting height: a magnified icon grows up out
          // of the dock (as on macOS), only the width makes room sideways.
          style={{ width: `calc(${BASE}px * var(--s, 1))`, height: BASE + 8 }}
        >
          {/* The name, above the icon, as macOS shows it. */}
          <span
            className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-[7px] bg-[#2b2a2a]/85 px-2.5 py-[3px] text-[12.5px] font-medium whitespace-nowrap text-white opacity-0 shadow-[0_4px_12px_-4px_rgb(0_0_0/0.5),inset_0_0_0_0.5px_rgb(255_255_255/0.15)] backdrop-blur-md transition-opacity duration-100 group-hover:opacity-100 group-focus-visible:opacity-100"
            style={{ bottom: `calc(${BASE}px * var(--s, 1) + 18px)` }}
          >
            {it.name}
            <span aria-hidden="true" className="absolute top-full left-1/2 size-0 -translate-x-1/2 border-x-[5px] border-t-[5px] border-x-transparent border-t-[#2b2a2a]/85" />
          </span>
          <span
            key={`${it.key}-${it.bounce ?? 0}`}
            className={cn("cl-dock-icon block shrink-0 rounded-[24%] group-focus-visible:ring-2 group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-stage-deep", it.bounce ? "cl-dock-bounce" : "")}
            style={{ width: `calc(${BASE}px * var(--s, 1))`, height: `calc(${BASE}px * var(--s, 1))` }}
          >
            <AppIcon app={it.app} className="size-full transition-[filter] duration-75 group-active:brightness-[0.62]" />
          </span>
          <span aria-hidden="true" className={cn("mt-[3px] mb-[1px] size-[4px] shrink-0 rounded-full bg-navy/80 transition-opacity duration-200", it.running ? "opacity-100" : "opacity-0")} />
        </button>
      ))}
    </div>
  )
}
