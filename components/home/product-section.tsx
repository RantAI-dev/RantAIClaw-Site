"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import { Globe, Puzzle, SquareTerminal } from "lucide-react"

import { cn } from "@/lib/utils"
import { useSeen } from "@/lib/hooks"
import { SectionHead } from "@/components/home/shared"
import { TuiDemo } from "@/components/home/tui-demo"
import { ChromeBar } from "@/components/home/chrome-bar"
import dynamic from "next/dynamic"

// The console and skills demos (and their stylesheet and fonts) load only when their tab is opened.
const ConsoleDemo = dynamic(() => import("@/components/home/console-demo").then((m) => m.ConsoleDemo), { ssr: false, loading: () => <div className="h-[560px] bg-[#0b0f14] sm:h-full" /> })
const SkillsDemo = dynamic(() => import("@/components/home/skills-demo").then((m) => m.SkillsDemo), { ssr: false, loading: () => <div className="h-[560px] bg-[#0b0f14] sm:h-full" /> })

/**
 * S3 — the product itself. One large window with three views: the terminal
 * UI (played in HTML), the web console and skills from ClawHub (real
 * screenshots, cropped and re-encoded as WebP; phones get a crop of the
 * part that matters, readable at their width).
 */

const TABS = [
  {
    id: "terminal",
    label: "Terminal",
    icon: SquareTerminal,
    caption: "rantaiclaw chat: a full-screen chat that asks before it runs anything risky.",
  },
  {
    id: "console",
    label: "Web console",
    icon: Globe,
    caption: "The optional web console: chat, channels, providers, schedules, skills and memory in one place.",
  },
  {
    id: "skills",
    label: "Skills",
    icon: Puzzle,
    caption: "Install skills from ClawHub. Every file is checked against its SHA-256 before it lands.",
  },
] as const
type TabId = (typeof TABS)[number]["id"]

export function ProductSection() {
  const [active, setActive] = useState<TabId>("terminal")
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const { ref, visible } = useSeen<HTMLDivElement>(0.3)
  const tab = TABS.find((t) => t.id === active) ?? TABS[0]

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let n: number | null = null
    if (e.key === "ArrowRight") n = (i + 1) % TABS.length
    if (e.key === "ArrowLeft") n = (i - 1 + TABS.length) % TABS.length
    if (e.key === "Home") n = 0
    if (e.key === "End") n = TABS.length - 1
    if (n === null) return
    e.preventDefault()
    setActive(TABS[n].id)
    tabRefs.current[n]?.focus()
  }

  return (
    <section id="product" aria-labelledby="product-title" className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead
          id="product-title"
          align="center"
          title="Terminal, browser, or both."
          lead="One agent behind both. Start in the terminal, open the console for the full view."
        />

        <div
          role="tablist"
          aria-label="Ways to use RantAI Claw"
          className="relative mx-auto mt-10 flex w-full max-w-md rounded-full bg-card p-1"
        >
          {/* One navy pill slides under the tabs (they share equal widths). */}
          <span
            aria-hidden="true"
            className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-navy transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(${TABS.findIndex((t) => t.id === active) * 100}%)` }}
          />
          {TABS.map((t, i) => {
            const on = t.id === active
            const Icon = t.icon
            return (
              <button
                key={t.id}
                ref={(n) => {
                  tabRefs.current[i] = n
                }}
                id={`product-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="product-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(t.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  "relative z-[1] flex h-10 flex-1 items-center justify-center gap-2 rounded-full text-[13px] font-medium whitespace-nowrap transition-[background-color,color,transform] duration-300 ease-out active:scale-[0.97] sm:text-sm",
                  on ? "text-white" : "text-fg/65 hover:bg-fg/[0.06] hover:text-fg"
                )}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0 max-[399px]:hidden" />
                {t.label}
              </button>
            )
          })}
        </div>

        <div
          ref={ref}
          id="product-panel"
          role="tabpanel"
          aria-labelledby={`product-tab-${tab.id}`}
          // A macOS window (Sequoia's ~10px corners); the console and its
          // Skills page are web pages, so they sit inside Chrome.
          className="cl-product-window mx-auto mt-6 flex max-w-[1080px] flex-col overflow-hidden rounded-[10px] bg-card shadow-[0_40px_120px_-44px_color-mix(in_srgb,var(--color-shade)_45%,transparent),0_0_0_0.5px_rgb(0_0_0/0.35)]"
        >
          {active !== "terminal" && <ChromeBar title="RantaiClaw Console" url={active === "skills" ? "127.0.0.1:3939/skills" : "127.0.0.1:3939"} />}
          <div className={cn("relative w-full sm:min-h-0 sm:flex-1", active === "terminal" && "max-sm:h-[480px]")}>
            {active === "terminal" && <TuiDemo active={visible} />}
            {active === "console" && <ConsoleDemo active={visible} />}
            {active === "skills" && <SkillsDemo active={visible} />}
          </div>
        </div>
        <p className="mx-auto mt-5 max-w-[40rem] text-center text-[14px] leading-relaxed text-fg/60">{tab.caption}</p>
      </div>
    </section>
  )
}
