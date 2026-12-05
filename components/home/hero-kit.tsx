"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"

import { cn } from "@/lib/utils"
import { useCopy, useReducedMotion } from "@/lib/hooks"
import { INSTALL, LINKS } from "@/lib/site"
import { si_apple, si_linux, windows_mark } from "@/lib/brand-paths"
import { BrandGlyph, CMD_COLORS, PillLink, Tip } from "@/components/home/shared"
import { AppIcon } from "@/components/home/app-icon"
import { SKINS } from "@/components/home/channel-skins"

/**
 * The pieces the hero is made of: the cycle through the chat apps, the
 * headline, the description, the buttons and the one-line reassurance.
 */

const HOLD_MS = 4200 // how long a finished conversation stays before the next app
const INTERLUDE_MS = 6500 // how long the web console stays up before the round starts again

/**
 * The cycle: which app is showing, how much of its conversation is on screen,
 * and whether the agent is typing. On first paint, and without JavaScript,
 * Telegram's conversation is complete. Under reduced motion nothing turns by
 * itself; picking an app still switches it, without the typing.
 */
export function useHeroCycle({ interlude: wantsInterlude }: { interlude?: () => boolean } = {}) {
  const reduce = useReducedMotion()
  const [idx, setIdx] = useState(0)
  const [shown, setShown] = useState(SKINS[0].lines.length)
  const [typing, setTyping] = useState(false)
  const [animate, setAnimate] = useState(false)
  const [auto, setAuto] = useState(true)
  const [onScreen, setOnScreen] = useState(true)
  const [play, setPlay] = useState(0)
  const [paused, setPaused] = useState(false)
  // After the last app, an optional beat for the web console (desktop stage only).
  const [interlude, setInterlude] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    const onVis = () => setOnScreen(!document.hidden && el.getBoundingClientRect().bottom > 0)
    document.addEventListener("visibilitychange", onVis)
    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [])

  useEffect(() => {
    if (play === 0) return
    const lines = SKINS[idx].lines.length
    if (reduce) {
      setTyping(false)
      setShown(lines)
      return
    }
    const timers = [
      setTimeout(() => setShown(1), 250),
      setTimeout(() => setTyping(true), 900),
      setTimeout(() => {
        setTyping(false)
        setShown(lines)
      }, 2100),
    ]
    return () => timers.forEach(clearTimeout)
  }, [play, idx, reduce])

  useEffect(() => {
    if (!auto || paused || reduce || !onScreen) return
    const t = setTimeout(
      () => {
        if (!interlude && idx === SKINS.length - 1 && wantsInterlude?.()) {
          setInterlude(true)
          return
        }
        setInterlude(false)
        setAnimate(true)
        setShown(0)
        setIdx((i) => (i + 1) % SKINS.length)
        setPlay((p) => p + 1)
      },
      interlude ? INTERLUDE_MS : play === 0 ? HOLD_MS : HOLD_MS + 2100
    )
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- wantsInterlude is read when the timer fires
  }, [auto, paused, reduce, onScreen, idx, play, interlude])

  const pick = (i: number) => {
    setAuto(false)
    setInterlude(false)
    setAnimate(!reduce)
    setShown(reduce ? SKINS[i].lines.length : 0)
    setTyping(false)
    setIdx(i)
    setPlay((p) => p + 1)
  }

  return { reduce, idx, skin: SKINS[idx], shown, typing, animate, pick, sectionRef, onScreen, paused, setPaused, play, interlude }
}

/**
 * The app's icon and name after "to". Every name sits in one grid cell, so the
 * slot is as wide as the widest name from the first paint and the line never
 * moves (no measuring, safe to server-render). The current name rolls in from
 * below while the previous one rolls out upward; the rest stay hidden. Above
 * md the names are left-aligned in the slot, below it they are centred.
 */
function AppName({ idx, prev, animate }: { idx: number; prev: number; animate: boolean }) {
  return (
    <span className="grid items-center leading-[0.9]">
      {SKINS.map((skin, n) => (
        <span
          key={skin.id}
          className={cn(
            "col-start-1 row-start-1 flex items-center gap-[0.16em] whitespace-nowrap",
            n === idx ? (animate ? "cl-name-in" : "") : n === prev && animate ? "cl-name-out" : "invisible"
          )}
        >
          <AppIcon app={skin.id} className="size-[0.82em]" />
          <span>{skin.name}</span>
        </span>
      ))}
    </span>
  )
}

const NAME_MS = 2400 // how long each app name stays in the headline

/**
 * "Lightweight AI agents / Speaks to ‹app›". The app name turns on its own
 * clock, independent of which window the stage shows; it holds still under
 * reduced motion and while the hero is off screen or the tab is hidden.
 */
export function Headline({ size = "lg" }: { size?: "lg" | "xl" }) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [prev, setPrev] = useState(-1)
  const [animate, setAnimate] = useState(false)
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (reduce) return
    const el = ref.current
    let visible = true
    let t: ReturnType<typeof setInterval> | undefined
    const start = () => {
      if (t || !visible || document.hidden) return
      t = setInterval(() => {
        setAnimate(true)
        setI((n) => {
          setPrev(n)
          return (n + 1) % SKINS.length
        })
      }, NAME_MS)
    }
    const stop = () => {
      clearInterval(t)
      t = undefined
    }
    const io = el ? new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) start()
      else stop()
    }) : null
    if (el) io?.observe(el)
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener("visibilitychange", onVis)
    start()
    return () => {
      stop()
      io?.disconnect()
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [reduce])
  return (
    <h1 ref={ref} id="hero-title" className="text-fg">
      <span className="sr-only">Lightweight AI agents that speak to Telegram, Discord, Slack, WhatsApp and Lark</span>
      <span aria-hidden="true" className="block text-[1.125rem] font-medium tracking-[-0.015em] text-fg-soft sm:text-[1.25rem] lg:text-[1.375rem]">
        Lightweight AI agents
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "mt-1 block leading-[1.02] font-medium tracking-[-0.045em]",
          size === "xl" ? "text-[2.75rem] sm:text-[4rem] lg:text-[5.25rem] xl:text-[6rem]" : "text-[2.75rem] sm:text-[3.75rem] lg:text-[4.5rem] xl:text-[5rem]"
        )}
      >
        <span className="block">Speaks to</span>
        <AppName idx={i} prev={prev} animate={animate} />
      </span>
    </h1>
  )
}

export function Lead({ className }: { className?: string }) {
  return (
    <p className={cn("mt-4 text-pretty text-[15px] leading-relaxed text-fg/80 sm:text-[18px]", className)}>One small Rust binary on your laptop or server.</p>
  )
}

export function Ctas({ className }: { className?: string }) {
  return (
    <div data-hero-cta className={cn("mt-6 flex flex-wrap items-center gap-3", className)}>
      <PillLink href="#install" variant="solid" icon="down">
        Install
      </PillLink>
      <PillLink href={LINKS.docs} variant="outline">
        Read the docs
      </PillLink>
    </div>
  )
}


/** Desktop: the lead set as a two-line statement beside the headline (hero B5). */
export function Statement({ className }: { className?: string }) {
  return (
    <p className={cn("text-[1.625rem] leading-[1.2] font-medium tracking-[-0.02em] text-balance text-fg", className)}>
      One small Rust binary
      <br />
      on your laptop or server.
    </p>
  )
}

const OS_MARKS = [
  { name: "Linux", path: si_linux },
  { name: "macOS", path: si_apple },
  { name: "Windows", path: windows_mark },
] as const

/** "Free and open source" with the real OS marks (one colour, not links). */
export function ReassureOs({ className }: { className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-fg/75 max-sm:gap-x-2 max-sm:text-[12px]", className)}>
      <span>Free and open source</span>
      {OS_MARKS.map((os) => (
        <span key={os.name} className="inline-flex items-center gap-1 font-medium text-fg/85">
          <BrandGlyph path={os.path} className="size-3.5" />
          {os.name}
        </span>
      ))}
    </p>
  )
}

/**
 * The install one-liner, short enough to sit beside the buttons: the URL is
 * shortened in the middle on screen, the copy button copies the full command
 * (also in the tooltip and for screen readers). Desktop only; phones go to
 * the install section through the Install button.
 */
export function InstallLine({ className }: { className?: string }) {
  const { state, copy } = useCopy()
  const full = INSTALL.unix
  return (
    <div className={cn("inline-flex h-10 max-w-full items-center gap-1 rounded-full bg-fg/[0.035] pr-1 pl-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-fg)_9%,transparent)]", className)}>
      <code title={full} className="truncate font-mono text-[12.5px] whitespace-nowrap">
        <span className="sr-only">{full}</span>
        <span aria-hidden="true">
          <span style={{ color: CMD_COLORS.sub }}>$</span> <span style={{ color: CMD_COLORS.command }}>curl</span> <span style={{ color: CMD_COLORS.flag }}>-fsSL</span>{" "}
          <span style={{ color: CMD_COLORS.string }}>…/bootstrap.sh</span> <span style={{ color: CMD_COLORS.pipe }}>|</span> <span style={{ color: CMD_COLORS.command }}>bash</span>
        </span>
      </code>
      <Tip label={state === "copied" ? "Copied" : state === "failed" ? "Select it" : "Copy"}>
        <button
          type="button"
          onClick={() => copy(full)}
          aria-label={state === "copied" ? "Install command copied" : "Copy the install command"}
          className="grid size-8 shrink-0 place-items-center rounded-full text-fg/60 transition-[background-color,color,transform] duration-150 ease-out hover:bg-fg/[0.06] hover:text-fg active:scale-[0.94]"
        >
          {state === "copied" ? <Check aria-hidden="true" className="size-4 text-[#166544]" /> : <Copy aria-hidden="true" className="size-4" />}
        </button>
      </Tip>
    </div>
  )
}
