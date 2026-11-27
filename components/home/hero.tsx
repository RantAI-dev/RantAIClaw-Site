"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/lib/hooks"
import { LINKS } from "@/lib/site"
import { PillLink, Tip } from "@/components/home/shared"
import { AppIcon } from "@/components/home/app-icon"
import { ChatScreen } from "@/components/home/chat-skins"
import { SKINS } from "@/components/home/channel-skins"

const HOLD_MS = 4200 // how long a finished conversation stays before the next app

/**
 * S1, the hero. Dusk: the headline says the agent "speaks to" a chat app,
 * and the chat window beside it is that app, with the agent answering in it.
 * Every few seconds both move to the next app; a visitor can also pick one.
 *
 * Without JavaScript, and on first paint, Telegram's conversation is drawn
 * complete, so nothing waits on a script. Under reduced motion nothing turns
 * by itself; picking an app still switches it, without the typing.
 */
export function Hero() {
  const reduce = useReducedMotion()
  const [idx, setIdx] = useState(0)
  const [shown, setShown] = useState(SKINS[0].lines.length)
  const [typing, setTyping] = useState(false)
  const [animate, setAnimate] = useState(false)
  const [auto, setAuto] = useState(true)
  const [onScreen, setOnScreen] = useState(true)
  const [play, setPlay] = useState(0) // bumps when a conversation should (re)play
  const sectionRef = useRef<HTMLElement>(null)
  const sunRef = useRef<HTMLDivElement>(null)

  const skin = SKINS[idx]

  // Only turn while the hero is on screen and the tab is visible.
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

  // Play the current conversation in: the question, the typing dots, the answer.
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

  // Move on to the next app after a pause, while autoplay is on.
  useEffect(() => {
    if (!auto || reduce || !onScreen) return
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
  }, [auto, reduce, onScreen, idx, play])

  const pick = (i: number) => {
    setAuto(false)
    setAnimate(!reduce)
    setShown(reduce ? SKINS[i].lines.length : 0)
    setTyping(false)
    setIdx(i)
    setPlay((p) => p + 1)
  }

  // The sun sinks as the page scrolls (one CSS variable, no re-render).
  useEffect(() => {
    const sun = sunRef.current
    const section = sectionRef.current
    if (!sun || !section || reduce) return
    let frame = 0
    const apply = () => {
      frame = 0
      const h = section.offsetHeight
      const k = Math.min(1, Math.max(0, window.scrollY / (h * 0.75)))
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

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* The dusk sky, the sun, the grain. The lower part is night, so the bar turns dark there. */}
      <div aria-hidden="true" className="cl-sky absolute inset-0 -z-10" />
      <div
        ref={sunRef}
        aria-hidden="true"
        className="cl-sun absolute -z-10 aspect-square w-[150vw] max-w-[1100px] rounded-full max-lg:top-[46%] max-lg:left-[-25vw] lg:top-[26%] lg:right-[0%] lg:w-[46vw]"
      />
      <div aria-hidden="true" className="cl-grain pointer-events-none absolute inset-0 -z-10" />
      {/* The sky's last light fades into the night, so the hero has no bottom edge. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[34vh] bg-gradient-to-b from-night/0 via-night/80 to-night" />
      <div aria-hidden="true" data-nav-dark className="pointer-events-none absolute inset-x-0 top-[68%] bottom-0" />

      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-5 pt-28 pb-[14vh] sm:px-8 lg:min-h-[100svh] lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16 lg:pt-32 lg:pb-[30vh] xl:gap-24">
        <div className="text-center lg:text-left">
          <h1 id="hero-title" className="text-ink">
            <span className="sr-only">Lightweight AI agents that speak to Telegram, Discord, Slack, WhatsApp and Lark</span>
            <span aria-hidden="true" className="block text-[1.375rem] font-medium tracking-[-0.02em] text-ink-soft sm:text-[1.75rem] lg:text-[2rem]">
              Lightweight AI agents
            </span>
            <span
              aria-hidden="true"
              className="mt-1 flex flex-wrap items-center justify-center gap-x-[0.28em] text-[2.75rem] leading-[1.02] font-medium tracking-[-0.045em] sm:text-[3.75rem] lg:justify-start lg:text-[4.5rem] xl:text-[5rem]"
            >
              <span>Speaks to</span>
              <span className="relative inline-flex items-center">
                {/* The widest name holds the space, so nothing shifts as names change. */}
                <span className="invisible inline-flex items-center gap-[0.18em]">
                  <span className="size-[0.82em]" />
                  WhatsApp
                </span>
                <span key={skin.id} className={cn("absolute inset-0 flex items-center justify-center gap-[0.18em] whitespace-nowrap lg:justify-start", animate && "cl-word-in")}>
                  <AppIcon app={skin.id} className="size-[0.82em] shadow-[0_4px_14px_-6px_rgb(60_20_0/0.45)]" />
                  <span className="underline decoration-ember-deep/70 decoration-dotted decoration-[0.06em] underline-offset-[0.14em]">{skin.name}</span>
                </span>
              </span>
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-[33rem] text-pretty text-[15px] leading-relaxed text-ink/80 sm:text-[18px] lg:mx-0">
            <span className="sm:hidden">One Rust binary on your own machine. Your agent answers in the chats you already use.</span>
            <span className="max-sm:hidden">
              One small Rust binary on your laptop or server. Your agent answers in the chat apps your people already use.
            </span>
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <PillLink href="#install" variant="ink" icon="down">
              Install
            </PillLink>
            <PillLink href={LINKS.docs} variant="outline-ink">
              Read the docs
            </PillLink>
          </div>
          {/* One line at every width: the phone, tablet and desktop versions never wrap, so a "·" never ends a line. */}
          <p className="mt-6 text-[13px] whitespace-nowrap text-ink/75">
            <span className="sm:hidden">Free · Open source · Runs on your machine</span>
            <span className="max-sm:hidden xl:hidden">Free, open source (AGPL-3.0) · Runs on your machine or server</span>
            <span className="max-xl:hidden">Free and open source (AGPL-3.0) · Runs on your machine or server · Linux, macOS, Windows</span>
          </p>
        </div>

        <div className="mx-auto w-full max-w-[400px] lg:mx-0">
          <div className="overflow-hidden rounded-[22px] shadow-[0_30px_80px_-30px_rgb(40_10_0/0.6)]">
            <ChatScreen
              key={skin.id}
              app={skin.id}
              lines={skin.lines.slice(0, shown)}
              typing={typing}
              fresh={animate}
              className="h-[400px] sm:h-[440px] lg:h-[480px]"
            />
          </div>
          <div className="mx-auto mt-4 flex w-fit items-center justify-center gap-1 rounded-[20px] bg-ink/75 p-1 backdrop-blur-md" role="group" aria-label="Show the agent in another chat app">
            {SKINS.map((s, i) => (
              <Tip key={s.id} label={s.name}>
                <button
                  type="button"
                  onClick={() => pick(i)}
                  aria-pressed={i === idx}
                  aria-label={s.name}
                  className="group grid size-11 place-items-center rounded-2xl transition-transform duration-200 ease-out active:scale-95"
                >
                  {/* Full colour always; the selected app is lifted and ringed. */}
                  <AppIcon
                    app={s.id}
                    className="size-8 ring-0 ring-white/90 ring-offset-2 ring-offset-[#2a1a12] transition-[transform,box-shadow] duration-200 ease-out group-hover:-translate-y-0.5 group-aria-pressed:-translate-y-1 group-aria-pressed:ring-2"
                  />
                </button>
              </Tip>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
