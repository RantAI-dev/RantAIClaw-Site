"use client"

import { useLayoutEffect, useRef, useState } from "react"

import { Tip } from "@/components/home/shared"

export type DevChip = { name: string; mark: React.ReactNode }

const CHIP = "flex shrink-0 items-center gap-1.5 rounded-full bg-fg/[0.06] py-1 pr-2.5 pl-2 text-[12.5px] whitespace-nowrap text-fg/70"
const GAP = 6

function Chip({ c }: { c: DevChip }) {
  return (
    <>
      <span aria-hidden="true" className="inline-flex size-3.5 shrink-0">
        {c.mark}
      </span>
      {c.name}
    </>
  )
}

/**
 * The channels in development, on one line: as many chips as fit the column,
 * then "+N more" with the rest in its tooltip. An invisible copy of every
 * chip is measured, so the count follows the column's width.
 */
export function DevChips({ items }: { items: DevChip[] }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(items.length)

  useLayoutEffect(() => {
    const wrap = wrapRef.current
    const measure = measureRef.current
    if (!wrap || !measure) return
    const update = () => {
      const kids = [...measure.children] as HTMLElement[]
      const widths = kids.slice(0, items.length).map((k) => k.offsetWidth)
      const more = kids[items.length]?.offsetWidth ?? 0
      const room = wrap.clientWidth
      let used = 0
      let n = 0
      for (let i = 0; i < items.length; i++) {
        const next = used + (i ? GAP : 0) + widths[i]
        const tail = i < items.length - 1 ? GAP + more : 0
        if (next + tail > room) break
        used = next
        n = i + 1
      }
      setFit(n)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [items.length])

  const rest = items.slice(fit)
  return (
    <div ref={wrapRef} className="relative mt-3">
      <ul className="flex gap-1.5 overflow-x-clip">
        {items.slice(0, fit).map((c) => (
          <li key={c.name} className={CHIP}>
            <Chip c={c} />
          </li>
        ))}
        {rest.length > 0 && (
          <li className="flex shrink-0">
            <Tip label={rest.map((c) => c.name).join(", ")}>
              <span
                tabIndex={0}
                aria-label={`${rest.length} more: ${rest.map((c) => c.name).join(", ")}`}
                className="flex cursor-default items-center rounded-full bg-fg/[0.06] px-2.5 py-1 text-[12.5px] whitespace-nowrap text-fg/70 tabular-nums transition-colors duration-200 hover:bg-fg/[0.1] hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
              >
                +{rest.length} more
              </span>
            </Tip>
          </li>
        )}
      </ul>
      <div ref={measureRef} aria-hidden="true" className="invisible absolute top-0 left-0 flex w-0 gap-1.5 overflow-hidden whitespace-nowrap">
        {items.map((c) => (
          <span key={c.name} className={CHIP}>
            <Chip c={c} />
          </span>
        ))}
        <span className="flex shrink-0 items-center rounded-full px-2.5 py-1 text-[12.5px] tabular-nums">+{items.length} more</span>
      </div>
    </div>
  )
}
