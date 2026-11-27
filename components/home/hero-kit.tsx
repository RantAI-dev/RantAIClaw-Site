"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/lib/hooks"
import { LINKS } from "@/lib/site"
import { PillLink, Tip } from "@/components/home/shared"
import { AppIcon } from "@/components/home/app-icon"
import { SKINS, type HeroSkin } from "@/components/home/channel-skins"

/**
 * The pieces every hero layout shares: the cycle through the chat apps,
 * the dusk sky with its sinking sun, the headline, the description, the
 * buttons, the one-line reassurance and the app dock. The layouts
 * (hero.tsx and hero-a/b/c.tsx) only arrange them.
 */

const HOLD_MS = 4200 // how long a finished conversation stays before the next app

/**
 * The cycle: which app is showing, how much of its conversation is on screen,
 * and whether the agent is typing. On first paint, and without JavaScript,
 * Telegram's conversation is complete. Under reduced motion nothing turns by
 * itself; picking an app still switches it, without the typing.
 */
export function useHeroCycle() {
  const reduce = useReducedMotion()
  const [idx, setIdx] = useState(0)
  const [shown, setShown] = useState(SKINS[0].lines.length)
  const [typing, setTyping] = useState(false)
  const [animate, setAnimate] = useState(false)
  const [auto, setAuto] = useState(true)
  const [onScreen, setOnScreen] = useState(true)
  const [play, setPlay] = useState(0)
  const [paused, setPaused] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const sunRef = useRef<HTMLDivElement>(null)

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
        setAnimate(true)
        setShown(0)
        setIdx((i) => (i + 1) % SKINS.length)
        setPlay((p) => p + 1)
      },
      play === 0 ? HOLD_MS : HOLD_MS + 2100
    )
    return () => clearTimeout(t)
  }, [auto, paused, reduce, onScreen, idx, play])

  // The sun sinks as the page scrolls (one CSS variable, no re-render).
  useEffect(() => {
    const sun = sunRef.current
    const section = sectionRef.current
    if (!sun || !section || reduce) return
    let frame = 0
    const apply = () => {
      frame = 0
      const k = Math.min(1, Math.max(0, window.scrollY / (section.offsetHeight * 0.75)))
      sun.style.setProperty("--sink", k.toFixed(3))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }
    apply()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
    }
  }, [reduce])

  const pick = (i: number) => {
    setAuto(false)
    setAnimate(!reduce)
    setShown(reduce ? SKINS[i].lines.length : 0)
    setTyping(false)
    setIdx(i)
    setPlay((p) => p + 1)
  }

  return { reduce, idx, skin: SKINS[idx], shown, typing, animate, pick, sectionRef, sunRef, onScreen, paused, setPaused, play }
}

/** The dusk sky: gradient, the sinking sun, grain, the fade into the night, and the bar's dark marker. */
export function Sky({ sunRef, sunClass, navDarkFrom = "68%" }: { sunRef: React.RefObject<HTMLDivElement | null>; sunClass: string; navDarkFrom?: string }) {
  return (
    <>
      <div aria-hidden="true" className="cl-sky absolute inset-0 -z-10" />
      <div ref={sunRef} aria-hidden="true" className={cn("cl-sun absolute -z-10 aspect-square rounded-full", sunClass)} />
      <div aria-hidden="true" className="cl-grain pointer-events-none absolute inset-0 -z-10" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[34vh] bg-gradient-to-b from-night/0 via-night/80 to-night" />
      <div aria-hidden="true" data-nav-dark className="pointer-events-none absolute inset-x-0 bottom-0" style={{ top: navDarkFrom }} />
    </>
  )
}

/** "Lightweight AI agents / Speaks to ‹app›", the app name turning with the cycle. */
export function Headline({ skin, animate, align = "responsive", size = "lg" }: { skin: HeroSkin; animate: boolean; align?: "responsive" | "center"; size?: "lg" | "xl" }) {
  const justify = align === "center" ? "justify-center" : "justify-center lg:justify-start"
  return (
    <h1 id="hero-title" className="text-ink">
      <span className="sr-only">Lightweight AI agents that speak to Telegram, Discord, Slack, WhatsApp and Lark</span>
      <span aria-hidden="true" className="block text-[1.375rem] font-medium tracking-[-0.02em] text-ink-soft sm:text-[1.75rem] lg:text-[2rem]">
        Lightweight AI agents
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "mt-1 flex flex-wrap items-center gap-x-[0.28em] leading-[1.02] font-medium tracking-[-0.045em]",
          justify,
          size === "xl" ? "text-[2.75rem] sm:text-[4rem] lg:text-[5.25rem] xl:text-[6rem]" : "text-[2.75rem] sm:text-[3.75rem] lg:text-[4.5rem] xl:text-[5rem]"
        )}
      >
        <span>Speaks to</span>
        <span className="relative inline-flex items-center">
          {/* The widest name holds the space, so nothing shifts as names change. */}
          <span className="invisible inline-flex items-center gap-[0.18em]">
            <span className="size-[0.82em]" />
            WhatsApp
          </span>
          <span key={skin.id} className={cn("absolute inset-0 flex items-center gap-[0.18em] whitespace-nowrap", justify, animate && "cl-word-in")}>
            <AppIcon app={skin.id} className="size-[0.82em] shadow-[0_4px_14px_-6px_rgb(60_20_0/0.45)]" />
            <span className="underline decoration-ember-deep/70 decoration-dotted decoration-[0.06em] underline-offset-[0.14em]">{skin.name}</span>
          </span>
        </span>
      </span>
    </h1>
  )
}

export function Lead({ className }: { className?: string }) {
  return (
    <p className={cn("mt-6 max-w-[33rem] text-pretty text-[15px] leading-relaxed text-ink/80 sm:text-[18px]", className)}>
      <span className="sm:hidden">One Rust binary on your own machine. Your agent answers in the chats you already use.</span>
      <span className="max-sm:hidden">One small Rust binary on your laptop or server. Your agent answers in the chat apps your people already use.</span>
    </p>
  )
}

export function Ctas({ className }: { className?: string }) {
  return (
    <div className={cn("mt-8 flex flex-wrap items-center gap-3", className)}>
      <PillLink href="#install" variant="ink" icon="down">
        Install
      </PillLink>
      <PillLink href={LINKS.docs} variant="outline-ink">
        Read the docs
      </PillLink>
    </div>
  )
}

/** One line at every width: phone, tablet and desktop versions never wrap, so a "·" never ends a line. */
export function Reassure({ className, wide = "xl" }: { className?: string; wide?: "xl" | "lg" }) {
  return (
    <p className={cn("mt-6 text-[13px] whitespace-nowrap text-ink/75", className)}>
      <span className="sm:hidden">Free · Open source · Runs on your machine</span>
      <span className={wide === "xl" ? "max-sm:hidden xl:hidden" : "max-sm:hidden lg:hidden"}>Free, open source (AGPL-3.0) · Runs on your machine or server</span>
      <span className={wide === "xl" ? "max-xl:hidden" : "max-lg:hidden"}>Free and open source (AGPL-3.0) · Runs on your machine or server · Linux, macOS, Windows</span>
    </p>
  )
}

/** The app dock: real icons, always full colour; the selected one is lifted and ringed. */
export function Dock({ idx, pick, className, labels = false }: { idx: number; pick: (i: number) => void; className?: string; labels?: boolean }) {
  return (
    <div className={cn("flex w-fit items-center justify-center gap-1 rounded-[20px] bg-ink/75 p-1 backdrop-blur-md", className)} role="group" aria-label="Show the agent in another chat app">
      {SKINS.map((s, i) => {
        const button = (
          <button
            key={s.id}
            type="button"
            onClick={() => pick(i)}
            aria-pressed={i === idx}
            aria-label={s.name}
            className={cn(
              "group flex h-11 items-center gap-2 rounded-2xl transition-[transform,background-color] duration-200 ease-out active:scale-95",
              labels ? "justify-center px-1.5 max-md:w-11 md:pr-3 md:aria-pressed:bg-white/10" : "w-11 justify-center"
            )}
          >
            <AppIcon
              app={s.id}
              className="size-8 ring-0 ring-white/90 ring-offset-2 ring-offset-[#2a1a12] transition-[transform,box-shadow] duration-200 ease-out group-hover:-translate-y-0.5 group-aria-pressed:-translate-y-1 group-aria-pressed:ring-2"
            />
            {labels && <span className="text-[13px] font-medium whitespace-nowrap text-cream/80 group-aria-pressed:text-cream max-md:hidden">{s.name}</span>}
          </button>
        )
        return labels ? (
          button
        ) : (
          <Tip key={s.id} label={s.name}>
            {button}
          </Tip>
        )
      })}
    </div>
  )
}

/** Review aid on the four hero pages only: flip between the hero layouts. Removed after the owner picks. */
export function HeroSwitcher({ current }: { current: "current" | "a" | "b" }) {
  const items = [
    { id: "current", label: "Current", href: "/" },
    { id: "a", label: "A", href: "/hero-a/" },
    { id: "b", label: "B", href: "/hero-b/" },
  ] as const
  return (
    <nav aria-label="Hero layouts (review)" className="fixed bottom-3 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-[#1b1411]/90 p-1 text-[12px] text-cream/70 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.7)] backdrop-blur-md">
      <span className="px-2">Hero</span>
      {items.map((it) => (
        <a
          key={it.id}
          href={it.href}
          aria-current={it.id === current ? "page" : undefined}
          className="grid h-8 min-w-8 place-items-center rounded-full px-2.5 font-medium transition-colors hover:bg-cream/10 hover:text-cream aria-[current]:bg-cream aria-[current]:text-night"
        >
          {it.label}
        </a>
      ))}
    </nav>
  )
}
