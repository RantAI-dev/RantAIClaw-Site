"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import { Globe, Puzzle, SquareTerminal } from "lucide-react"

import { cn } from "@/lib/utils"
import { withBase } from "@/lib/path"
import { useSeen } from "@/lib/hooks"
import { SectionHead } from "@/components/home/shared"
import { TuiDemo } from "@/components/home/tui-demo"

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
    caption: "The optional web console: chats, channels, providers, schedules and memory in one place.",
  },
  {
    id: "skills",
    label: "Skills",
    icon: Puzzle,
    caption: "Install skills from ClawHub. Every file is checked against its SHA-256 before it lands.",
  },
] as const
type TabId = (typeof TABS)[number]["id"]

function Shot({ base, alt, phoneAlt }: { base: "webui" | "clawhub"; alt: string; phoneAlt: string }) {
  return (
    <>
      <picture className="max-sm:hidden">
        <source media="(min-width: 1100px)" srcSet={withBase(`/home/v2/${base}-1456.webp`)} />
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer */}
        <img
          src={withBase(`/home/v2/${base}-960.webp`)}
          alt={alt}
          width={1456}
          height={base === "webui" ? 906 : 850}
          loading="lazy"
          decoding="async"
          className="block size-full object-cover object-top"
        />
      </picture>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer */}
      <img
        src={withBase(`/home/v2/${base}-phone.webp`)}
        alt={phoneAlt}
        width={720}
        height={base === "webui" ? 1080 : 687}
        loading="lazy"
        decoding="async"
        className="block size-full object-cover object-top sm:hidden"
      />
    </>
  )
}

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
    <section id="product" aria-labelledby="product-title" data-nav-dark className="relative px-5 py-20 sm:px-8 lg:py-28">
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
          className="mx-auto mt-10 flex w-full max-w-md rounded-full bg-panel p-1"
        >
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
                  "flex h-10 flex-1 items-center justify-center gap-2 rounded-full text-[13px] font-medium whitespace-nowrap transition-[background-color,color,transform] duration-200 ease-out active:scale-[0.97] sm:text-sm",
                  on ? "bg-cream text-night" : "text-cream/65 hover:bg-cream/[0.06] hover:text-cream"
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
          className="mx-auto mt-6 max-w-[1080px] overflow-hidden rounded-[20px] bg-panel shadow-[0_40px_120px_-40px_rgb(0_0_0/0.8)] sm:rounded-[24px]"
        >
          <div
            className={cn(
              "relative w-full",
              active === "terminal" ? "h-[460px] sm:h-[500px] lg:h-auto lg:aspect-[1456/780]" : "aspect-[580/1080] sm:aspect-[1456/906]",
              active === "skills" && "aspect-[720/687] sm:aspect-[1456/850]"
            )}
          >
            {active === "terminal" && <TuiDemo active={visible} />}
            {active === "console" && (
              <Shot
                base="webui"
                alt="The RantAI Claw web console: navigation for chat, channels, providers, schedules, skills, knowledge bases and memory; a new chat; and the session's runtime, channels and active skills."
                phoneAlt="The RantAI Claw web console's menu: chat, status, channels, MCP servers, providers, tools and autonomy, schedules, ClawHub skills, knowledge bases, memory, persona and configuration."
              />
            )}
            {active === "skills" && (
              <Shot
                base="clawhub"
                alt="ClawHub, the public skill registry, listing popular skills with stars and downloads."
                phoneAlt="ClawHub's list of popular skills, each with a short description."
              />
            )}
          </div>
        </div>
        <p className="mx-auto mt-5 max-w-[40rem] text-center text-[14px] leading-relaxed text-cream/55">{tab.caption}</p>
      </div>
    </section>
  )
}
