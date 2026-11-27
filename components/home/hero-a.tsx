"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { ArrowLeft, ArrowRight, Globe, Info, Pause, Play, Plus, RotateCcw, RotateCw, Star, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { withBase } from "@/lib/path"
import { useReducedMotion } from "@/lib/hooks"
import { ChatScreen } from "@/components/home/chat-skins"
import { SKINS } from "@/components/home/channel-skins"
import { AppIcon } from "@/components/home/app-icon"
import { Ctas, Headline, Lead, Reassure, Sky, useHeroCycle } from "@/components/home/hero-kit"

const ConsoleDemo = dynamic(() => import("@/components/home/console-demo").then((m) => m.ConsoleDemo), {
  ssr: false,
  loading: () => <div className="size-full bg-[#0b0f14]" />,
})

/**
 * The hero: the headline above a desktop painted in our dusk. On the
 * desktop sit real windows a visitor can use: the active chat app (its own
 * dark skin under a title bar), a Terminal running `rantaiclaw daemon` that
 * logs the same message (the agent runs on your machine), and a browser with
 * the web console (claw-ui is a web app served by `rantaiclaw ui start` at
 * http://127.0.0.1:3939; there is no desktop app). Windows drag by their
 * title bar, focus on click, close, minimise into the dock and zoom; the dock
 * opens or focuses them. The demo cycles through the chat apps until the
 * visitor touches anything, with a pause button; still under reduced motion.
 *
 * On phones the stage holds a phone instead: the active chat app over an
 * iOS-style dock, and a home indicator that shows the home screen.
 */

type WinId = "chat" | "terminal" | "browser"
type Box = { x: number; y: number; w: number; h: number } // percent of the stage
type WinState = Box & { open: boolean; min: boolean; z: number; zoomed: Box | null }

// Defaults: the terminal overlaps only the chat window's right edge (its padding), never its text.
const DEFAULTS: Record<WinId, Box> = {
  chat: { x: 5, y: 5, w: 54, h: 76 },
  terminal: { x: 55, y: 32, w: 40, h: 46 },
  browser: { x: 9, y: 6, w: 70, h: 76 },
}
const ZOOM: Box = { x: 2, y: 3, w: 96, h: 80 }
const initialWins = (): Record<WinId, WinState> => ({
  chat: { ...DEFAULTS.chat, open: true, min: false, z: 2, zoomed: null },
  terminal: { ...DEFAULTS.terminal, open: true, min: false, z: 3, zoomed: null },
  browser: { ...DEFAULTS.browser, open: false, min: false, z: 1, zoomed: null },
})

const SENDER: Record<string, { sender: string; id: number; ms: number }> = {
  telegram: { sender: "@you", id: 8812, ms: 1840 },
  discord: { sender: "nadia", id: 1311, ms: 2210 },
  slack: { sender: "Rina", id: 4087, ms: 2630 },
  whatsapp: { sender: "+15550142", id: 5521, ms: 1570 },
  lark: { sender: "Mei", id: 7604, ms: 1980 },
}

function plain(node: React.ReactNode): string {
  if (typeof node === "string") return node
  return "x".repeat(40)
}

function DaemonLog({ step, app }: { step: number; app: (typeof SKINS)[number] }) {
  const s = SENDER[app.id]
  const q = app.lines[0]
  const a = app.lines[1]
  const ts = (sec: number) => `2026-11-27T11:41:${String(sec).padStart(2, "0")}.${String(183 + sec * 37).slice(0, 3)}Z`
  const line = (sec: number, msg: string, fields: [string, string | number][]) => (
    <p>
      <span className="text-[#8b8b8b]">{ts(sec)} </span>
      <span className="text-[#5fd75f]"> INFO </span>
      <span className="text-[#8b8b8b]">rantaiclaw::channels::dispatch: </span>
      {msg}
      {fields.map(([k, v]) => (
        <span key={k}>
          {" "}
          <i className="text-[#b9b9b9]">{k}</i>={v}
        </span>
      ))}
    </p>
  )
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end gap-1 overflow-hidden px-3 pt-2 pb-2.5 font-mono text-[10.5px] leading-[1.45] break-all text-[#e6e6e6] select-none xl:text-[11px]">
      <p>
        <span className="text-[#5eb8ff]">you@laptop</span>:~$ rantaiclaw daemon
      </p>
      <p>🧠 RantaiClaw daemon started</p>
      <p className="whitespace-pre">{"   Gateway:  http://127.0.0.1:9393"}</p>
      <p className="whitespace-pre">{"   Components: gateway, channels, heartbeat, scheduler"}</p>
      <p className="whitespace-pre">{"   Ctrl+C to stop"}</p>
      {step >= 1 && line(2, "channel message received", [["channel", app.id], ["sender", s.sender], ["message_id", s.id], ["chars", plain(q.body).length]])}
      {step >= 2 && line(2, "processing channel message", [])}
      {step >= 3 && line(4, "channel reply", [["channel", app.id], ["message_id", s.id], ["ms", s.ms], ["chars", plain(a.body).length]])}
    </div>
  )
}

/** The stage's art: a painted dusk, drawn in SVG, with soft brushed edges and grain. */
function DuskArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="dk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4e2" />
          <stop offset="0.36" stopColor="#ffe0b6" />
          <stop offset="0.58" stopColor="#ffb878" />
          <stop offset="0.74" stopColor="#f58a4a" />
          <stop offset="1" stopColor="#c45524" />
        </linearGradient>
        <radialGradient id="dk-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff8e6" />
          <stop offset="0.35" stopColor="#ffdf9e" />
          <stop offset="0.7" stopColor="#ffb36b" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff9a52" stopOpacity="0" />
        </radialGradient>
        <filter id="dk-brush" x="-10%" y="-30%" width="120%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.03" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="46" />
        </filter>
      </defs>
      <rect width="1600" height="1000" fill="url(#dk-sky)" />
      <circle cx="1180" cy="660" r="300" fill="url(#dk-sun)" />
      {/* Brushed clouds. */}
      <g filter="url(#dk-brush)" opacity="0.7">
        <path d="M80 250 C 320 205, 560 230, 760 262 C 560 288, 300 292, 80 250 Z" fill="#ffffff" opacity="0.55" />
        <path d="M900 170 C 1120 140, 1350 160, 1540 190 C 1340 210, 1100 214, 900 170 Z" fill="#fff6ea" opacity="0.6" />
        <path d="M300 420 C 620 380, 980 400, 1260 440 C 960 466, 620 470, 300 420 Z" fill="#ffd6a8" opacity="0.55" />
        <path d="M-40 560 C 240 520, 560 540, 820 572 C 520 598, 200 600, -40 560 Z" fill="#ffc28a" opacity="0.5" />
      </g>
      {/* Painted hills, darkest in front. */}
      <g filter="url(#dk-brush)">
        <path d="M-60 760 C 220 700, 420 720, 640 748 C 900 780, 1160 700, 1660 742 L 1660 1060 L -60 1060 Z" fill="#e47a3e" opacity="0.85" />
        <path d="M-60 840 C 260 790, 520 820, 820 846 C 1100 870, 1340 800, 1660 830 L 1660 1060 L -60 1060 Z" fill="#c4592a" />
        <path d="M-60 920 C 300 880, 640 910, 980 930 C 1240 945, 1440 900, 1660 912 L 1660 1060 L -60 1060 Z" fill="#8e3a1b" />
      </g>
    </svg>
  )
}

function TerminalIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-grid shrink-0 place-items-center rounded-[24%] bg-[#1c1c1c] font-mono font-bold text-[#7ee2b3] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]", className)}>
      <span className="text-[0.42em] leading-none">$_</span>
    </span>
  )
}


function BrowserIcon({ className }: { className?: string }) {
  // A neutral browser tile: a globe, no browser maker's mark.
  return (
    <span aria-hidden="true" className={cn("inline-grid shrink-0 place-items-center rounded-[24%] bg-gradient-to-b from-[#4f8ff7] to-[#2563eb] text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)]", className)}>
      <Globe className="size-[60%]" strokeWidth={1.8} />
    </span>
  )
}

/** The three traffic lights, real buttons with labels. */
function Lights({ name, onClose, onMin, onZoom }: { name: string; onClose: () => void; onMin: () => void; onZoom: () => void }) {
  const b = "group/l grid size-3 place-items-center rounded-full outline-offset-2 transition-[filter] hover:brightness-110"
  return (
    <span className="group/lights flex items-center gap-2" onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" onClick={onClose} aria-label={`Close ${name}`} className={cn(b, "bg-[#ff5f57]")}>
        <X aria-hidden="true" className="size-2 text-[#4d0000] opacity-0 group-hover/lights:opacity-100" strokeWidth={3} />
      </button>
      <button type="button" onClick={onMin} aria-label={`Minimise ${name}`} className={cn(b, "bg-[#febc2e]")}>
        <span aria-hidden="true" className="h-[1.5px] w-[7px] rounded bg-[#5a3e00] opacity-0 group-hover/lights:opacity-100" />
      </button>
      <button type="button" onClick={onZoom} aria-label={`Zoom ${name}`} className={cn(b, "bg-[#28c840]")}>
        <Plus aria-hidden="true" className="size-2 text-[#004d00] opacity-0 group-hover/lights:opacity-100" strokeWidth={3} />
      </button>
    </span>
  )
}

export function HeroA() {
  const { idx, skin, shown, typing, animate, pick, sectionRef, sunRef, paused, setPaused, play } = useHeroCycle()
  const reduce = useReducedMotion()
  const [wins, setWins] = useState(initialWins)
  const [step, setStep] = useState(3)
  const [touched, setTouched] = useState(false)
  const [phoneHome, setPhoneHome] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const winRefs = useRef<Record<WinId, HTMLDivElement | null>>({ chat: null, terminal: null, browser: null })
  const dockRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const zTop = useRef(3)

  // The daemon logs the message as the chat plays it: received, processing, reply.
  useEffect(() => {
    if (shown === 0) setStep(0)
    else if (typing) setStep(2)
    else if (shown === 1) setStep(1)
    else setStep(3)
  }, [shown, typing])

  /** Any touch stops the demo for good (the pause button can start it again). */
  const interact = useCallback(() => {
    setTouched(true)
    setPaused(true)
  }, [setPaused])

  const patch = (id: WinId, p: Partial<WinState>) => setWins((w) => ({ ...w, [id]: { ...w[id], ...p } }))
  const focus = (id: WinId) => {
    zTop.current += 1
    patch(id, { z: zTop.current })
  }

  /** Animate a window to or from its dock icon (minimise / restore), or a small scale (close / open). */
  const animateWin = (id: WinId, kind: "close" | "open" | "min" | "restore", dockKey: string) => {
    const el = winRefs.current[id]
    if (!el || reduce || !el.animate) return Promise.resolve()
    el.getAnimations().forEach((a) => a.cancel())
    const ease = "cubic-bezier(0.22, 1, 0.36, 1)"
    if (kind === "close") return el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.92)" }], { duration: 180, easing: ease, fill: "forwards" }).finished.then(() => {})
    if (kind === "open") return el.animate([{ opacity: 0, transform: "translateY(18px) scale(0.92)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: ease }).finished.then(() => {})
    const d = dockRefs.current[dockKey]?.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const dx = d ? d.left + d.width / 2 - (r.left + r.width / 2) : 0
    const dy = d ? d.top + d.height / 2 - (r.top + r.height / 2) : r.height
    const away = { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(0.06)` }
    const frames = kind === "min" ? [{ opacity: 1, transform: "none" }, away] : [away, { opacity: 1, transform: "none" }]
    return el.animate(frames, { duration: 380, easing: ease, fill: kind === "min" ? "forwards" : "none" }).finished.then(() => {})
  }

  const dockKeyOf = (id: WinId) => (id === "chat" ? skin.id : id)

  const closeWin = async (id: WinId) => {
    interact()
    await animateWin(id, "close", dockKeyOf(id))
    patch(id, { open: false, min: false })
  }
  const minWin = async (id: WinId) => {
    interact()
    await animateWin(id, "min", dockKeyOf(id))
    patch(id, { min: true })
  }
  const zoomWin = (id: WinId) => {
    interact()
    setWins((w) => {
      const cur = w[id]
      return { ...w, [id]: cur.zoomed ? { ...cur, ...cur.zoomed, zoomed: null } : { ...cur, ...ZOOM, zoomed: { x: cur.x, y: cur.y, w: cur.w, h: cur.h } } }
    })
    focus(id)
  }
  /** Dock: focus an open window, restore a minimised one, or launch a closed one. */
  const launch = (id: WinId, chatIndex?: number) => {
    interact()
    const cur = wins[id]
    if (id === "chat" && chatIndex !== undefined && chatIndex !== idx) pick(chatIndex)
    focus(id)
    if (!cur.open) {
      patch(id, { open: true, min: false })
      requestAnimationFrame(() => animateWin(id, "open", dockKeyOf(id)))
    } else if (cur.min) {
      winRefs.current[id]?.getAnimations().forEach((a) => a.cancel())
      patch(id, { min: false })
      requestAnimationFrame(() => animateWin(id, "restore", id === "chat" && chatIndex !== undefined ? SKINS[chatIndex].id : dockKeyOf(id)))
    }
  }
  const reset = () => {
    setWins(initialWins())
    zTop.current = 3
    setTouched(false)
    setPaused(false)
  }

  // Drag by the title bar, inside the stage. Pointer events; touch-action is
  // off only on the title bars, and the desktop stage is not shown on phones.
  const drag = useRef<{ id: WinId; sx: number; sy: number; bx: number; by: number } | null>(null)
  const [dragging, setDragging] = useState<WinId | null>(null)
  const onBarDown = (id: WinId) => (e: React.PointerEvent) => {
    if (e.button !== 0) return
    interact()
    focus(id)
    const w = wins[id]
    drag.current = { id, sx: e.clientX, sy: e.clientY, bx: w.x, by: w.y }
    setDragging(id)
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onBarMove = (e: React.PointerEvent) => {
    const d = drag.current
    const stage = stageRef.current?.getBoundingClientRect()
    if (!d || !stage) return
    const w = wins[d.id]
    const x = Math.min(100 - w.w, Math.max(0, d.bx + ((e.clientX - d.sx) / stage.width) * 100))
    const y = Math.min(96 - 6, Math.max(0, d.by + ((e.clientY - d.sy) / stage.height) * 100))
    patch(d.id, { x, y, zoomed: null })
  }
  const onBarUp = () => {
    drag.current = null
    setDragging(null)
  }

  const anyOpen = (Object.keys(wins) as WinId[]).some((k) => wins[k].open && !wins[k].min)
  const isPaused = paused || reduce

  const windowFrame = (id: WinId, title: React.ReactNode, body: React.ReactNode, opts: { name: string; chrome?: "mac" | "browser"; label?: string } ) => {
    const w = wins[id]
    if (!w.open) return null
    return (
      <div
        ref={(el) => {
          winRefs.current[id] = el
        }}
        role={opts.label ? "img" : undefined}
        aria-label={opts.label}
        onPointerDown={() => {
          if (w.z !== zTop.current) focus(id)
        }}
        className={cn(
          "absolute flex flex-col overflow-hidden rounded-[12px] shadow-[0_30px_70px_-20px_rgb(30_8_0/0.7),0_0_0_1px_rgb(0_0_0/0.3)]",
          w.min && "invisible",
          dragging !== id && "transition-[left,top,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        )}
        style={{ left: `${w.x}%`, top: `${w.y}%`, width: `${w.w}%`, height: `${w.h}%`, zIndex: w.z }}
      >
        <div
          onPointerDown={onBarDown(id)}
          onPointerMove={onBarMove}
          onPointerUp={onBarUp}
          onPointerCancel={onBarUp}
          onDoubleClick={() => zoomWin(id)}
          className={cn("relative flex shrink-0 cursor-default touch-none items-center gap-2 select-none", opts.chrome === "browser" ? "h-10 bg-[#1f2023] pl-3" : "h-8 bg-[#2a2a2c] px-3")}
        >
          <Lights name={opts.name} onClose={() => closeWin(id)} onMin={() => minWin(id)} onZoom={() => zoomWin(id)} />
          {title}
        </div>
        {body}
      </div>
    )
  }

  const dockBtn = (key: string, name: string, icon: React.ReactNode, running: boolean, onClick: () => void, dot: string) => (
    <button
      key={key}
      ref={(el) => {
        dockRefs.current[key] = el
      }}
      type="button"
      onClick={onClick}
      aria-label={running ? `${name} (open)` : name}
      className="group relative flex flex-col items-center"
    >
      <span className="transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:scale-[1.18] motion-reduce:transition-none">{icon}</span>
      <span aria-hidden="true" className={cn("mt-1 size-1 rounded-full transition-opacity", dot, running ? "opacity-90" : "opacity-0")} />
    </button>
  )
  const iconCls = "size-12 shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)]"
  const chatRunning = wins.chat.open

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <Sky sunRef={sunRef} navDarkFrom="80%" sunClass="w-[150vw] left-[-25vw] top-[40%] max-w-none lg:w-[70vw] lg:left-[15vw] lg:top-[30%]" />

      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 pt-28 pb-[12vh] text-center sm:px-8 lg:pt-28 lg:pb-[14vh]">
        <Headline skin={skin} animate={animate} align="center" />
        <Lead className="mx-auto" />
        <Ctas className="justify-center" />
        <Reassure wide="lg" />

        {/* The stage: on a desktop it fits the screen under the bar, with room above and below. */}
        <div
          ref={stageRef}
          className="relative mt-12 w-full scroll-mt-[6.5rem] overflow-hidden rounded-[28px] text-left shadow-[0_40px_120px_-40px_rgb(40_10_0/0.75)] max-lg:aspect-[9/14] max-lg:max-w-[440px] lg:mt-14 lg:aspect-[16/10] lg:h-[min(calc(100dvh-8.5rem),760px)] lg:w-auto lg:max-w-full"
          onDoubleClick={(e) => {
            if (e.target === e.currentTarget && !anyOpen) reset()
          }}
        >
          <DuskArt />
          <div aria-hidden="true" className="cl-grain pointer-events-none absolute inset-0" />

          <div className="absolute top-2.5 right-2.5 z-[60] flex gap-1.5">
            {touched && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1d120c]/45 px-3 text-[12px] font-medium text-white backdrop-blur-md transition-colors hover:bg-[#1d120c]/65 max-lg:hidden"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={isPaused ? "Play the demo" : "Pause the demo"}
              className="grid size-9 place-items-center rounded-full bg-[#1d120c]/45 text-white backdrop-blur-md transition-[background-color,transform] duration-200 hover:bg-[#1d120c]/65 active:scale-95 max-lg:size-8"
            >
              {isPaused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
            </button>
          </div>

          {/* Desktop. */}
          <div className="absolute inset-0 max-lg:hidden">
            {!anyOpen && (
              <div className="absolute inset-0 grid place-items-center pb-[12%] text-center">
                <p className="rounded-full bg-[#1d120c]/40 px-4 py-2 text-[13px] text-white backdrop-blur-md">Open an app from the dock</p>
              </div>
            )}

            {windowFrame(
              "chat",
              <span className="pointer-events-none absolute inset-x-24 truncate text-center text-[12px] font-medium text-white/70">{skin.name}</span>,
              <div key={`${skin.id}-${play}`} className="cl-win-open flex min-h-0 flex-1 flex-col">
                <ChatScreen
                  app={skin.id}
                  lines={skin.lines.slice(0, shown)}
                  typing={typing}
                  fresh={animate}
                  className="min-h-0 flex-1"
                  listClass="justify-start pr-[11%]"
                />
              </div>,
              { name: skin.name }
            )}

            {windowFrame(
              "terminal",
              <span className="pointer-events-none absolute inset-x-24 truncate text-center text-[12px] font-medium text-white/70">you@laptop: ~ — rantaiclaw daemon</span>,
              <div className="flex min-h-0 flex-1 flex-col bg-[#1c1c1c]">
                <DaemonLog step={step} app={skin} />
              </div>,
              { name: "Terminal", label: `Terminal: rantaiclaw daemon logs the ${skin.name} message as it is received and answered` }
            )}

            {windowFrame(
              "browser",
              <span className="pointer-events-none ml-3 flex h-full min-w-0 items-end">
                <span className="flex h-8 max-w-[220px] min-w-0 items-center gap-2 rounded-t-[10px] bg-[#35363a] px-3 text-[12px] text-white/85">
                  {/* eslint-disable-next-line @next/next/no-img-element -- the console's own favicon mark */}
                  <img src={withBase("/home/v2/rantaiclaw-mark.png")} alt="" width={16} height={16} className="size-4 shrink-0 rounded-[3px]" />
                  <span className="truncate">RantaiClaw Console</span>
                  <X aria-hidden="true" className="size-3 shrink-0 text-white/50" />
                </span>
                <Plus aria-hidden="true" className="mb-2 ml-2 size-4 shrink-0 text-white/50" />
              </span>,
              <>
                <div aria-hidden="true" className="flex h-9 shrink-0 items-center gap-2 bg-[#35363a] px-2 text-white/60">
                  <ArrowLeft className="size-4" />
                  <ArrowRight className="size-4 text-white/30" />
                  <RotateCw className="size-3.5" />
                  <span className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#202124] px-3 text-[12.5px]">
                    <Info className="size-3.5 shrink-0" />
                    <span className="truncate text-white/85">127.0.0.1:3939</span>
                    <Star className="ml-auto size-3.5 shrink-0" />
                  </span>
                </div>
                <div className="relative min-h-0 flex-1">{wins.browser.open && <ConsoleDemo active />}</div>
              </>,
              { name: "RantaiClaw Console" }
            )}

            <div className="absolute inset-x-0 bottom-[3%] z-[50] flex justify-center">
              <div role="group" aria-label="Dock" className="flex items-end gap-2.5 rounded-[22px] bg-white/30 px-3 pt-2.5 pb-1 shadow-[0_10px_30px_-10px_rgb(40_10_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.35)] backdrop-blur-xl">
                {SKINS.map((s, i) =>
                  dockBtn(s.id, s.name, <AppIcon app={s.id} className={iconCls} />, chatRunning && i === idx, () => launch("chat", i), "bg-[#1d120c]")
                )}
                <span aria-hidden="true" className="mx-1 mb-3 h-9 w-px self-center bg-[#1d120c]/20" />
                {dockBtn("terminal", "Terminal", <TerminalIcon className={cn(iconCls, "text-[48px]")} />, wins.terminal.open, () => launch("terminal"), "bg-[#1d120c]")}
                {dockBtn("browser", "Browser: RantaiClaw Console", <BrowserIcon className={iconCls} />, wins.browser.open, () => launch("browser"), "bg-[#1d120c]")}
              </div>
            </div>
          </div>

          {/* Phones and tablets: a phone screen with the active chat app and an iOS-style dock. */}
          <div className="absolute inset-0 flex items-center justify-center px-5 pt-14 pb-5 lg:hidden">
            <div className="flex h-full w-full max-w-[320px] flex-col overflow-hidden rounded-[40px] bg-black shadow-[0_30px_70px_-20px_rgb(30_8_0/0.7)] ring-[6px] ring-[#1d120c]/85">
              <div className="relative flex h-9 shrink-0 items-center justify-between bg-black px-6 text-[13px] font-semibold text-white">
                <span>19:30</span>
                <span aria-hidden="true" className="absolute top-2 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-[#111]" />
                <span aria-hidden="true" className="text-[11px]">●●● 5G</span>
              </div>
              {phoneHome ? (
                <div className="relative isolate flex min-h-0 flex-1 flex-col">
                  <DuskArt />
                  <ul className="relative grid grid-cols-4 gap-x-2 gap-y-5 px-4 pt-8">
                    {SKINS.map((s, i) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => {
                            interact()
                            setPhoneHome(false)
                            if (i !== idx) pick(i)
                          }}
                          className="flex w-full flex-col items-center gap-1"
                        >
                          <AppIcon app={s.id} className="size-[52px] shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)]" />
                          <span className="text-[11px] font-medium text-[#1d120c]">{s.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div key={`${skin.id}-${play}`} className="cl-win-open flex min-h-0 flex-1 flex-col">
                  <ChatScreen app={skin.id} lines={skin.lines.slice(0, shown)} typing={typing} fresh={animate} className="min-h-0 flex-1" />
                </div>
              )}
              <div className="shrink-0 bg-black px-2 pt-2 pb-1">
                <div role="group" aria-label="Apps" className="flex items-end justify-between rounded-[24px] bg-white/[0.14] px-2 pt-2 pb-1 backdrop-blur-xl">
                  {SKINS.map((s, i) =>
                    dockBtn(
                      `p-${s.id}`,
                      s.name,
                      <AppIcon app={s.id} className="size-11 shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)] max-[379px]:size-10" />,
                      !phoneHome && i === idx,
                      () => {
                        interact()
                        setPhoneHome(false)
                        if (i !== idx) pick(i)
                      },
                      "bg-white"
                    )
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPhoneHome((h) => !h)}
                  aria-label={phoneHome ? "Back to the app" : "Home screen"}
                  className="mx-auto mt-1 grid h-6 w-32 place-items-center"
                >
                  <span aria-hidden="true" className="h-[5px] w-28 rounded-full bg-white/80" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
