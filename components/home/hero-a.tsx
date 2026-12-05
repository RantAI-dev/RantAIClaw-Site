"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { Pause, Play, Plus, RotateCcw, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { withBase } from "@/lib/path"
import { useReducedMotion } from "@/lib/hooks"
import { ChatScreen, type SkinId } from "@/components/home/chat-skins"
import { SKINS } from "@/components/home/channel-skins"
import { AppIcon } from "@/components/home/app-icon"
import { DesktopApp } from "@/components/home/desktop-apps"
import { MacDock, type DockItem } from "@/components/home/mac-dock"
import { ChromeBar } from "@/components/home/chrome-bar"
import { Ctas, Headline, InstallLine, Lead, ReassureOs, Statement, useHeroCycle } from "@/components/home/hero-kit"

const ConsoleDemo = dynamic(() => import("@/components/home/console-demo").then((m) => m.ConsoleDemo), {
  ssr: false,
  loading: () => <div className="size-full bg-[#0b0f14]" />,
})

/**
 * The hero: the headline above a desktop painted in warm sandstone and clay. On the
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

type WinId = SkinId | "terminal" | "browser"
type Box = { x: number; y: number; w: number; h: number } // percent of the stage
type WinState = Box & { open: boolean; min: boolean; z: number; zoomed: Box | null }

// Every chat app, and the console in Chrome, opens in the same place; the
// terminal overlaps only that window's right edge (its padding), never its text.
const CHAT_BOX: Box = { x: 4, y: 4, w: 62, h: 77 }
const DEFAULTS: Record<WinId, Box> = {
  telegram: CHAT_BOX,
  discord: CHAT_BOX,
  slack: CHAT_BOX,
  whatsapp: CHAT_BOX,
  lark: CHAT_BOX,
  terminal: { x: 63, y: 27, w: 34, h: 44 },
  browser: CHAT_BOX,
}
const ZOOM: Box = { x: 2, y: 3, w: 96, h: 80 }
const initialWins = (): Record<WinId, WinState> => {
  const w = {} as Record<WinId, WinState>
  for (const id of Object.keys(DEFAULTS) as WinId[]) w[id] = { ...DEFAULTS[id], open: false, min: false, z: 1, zoomed: null }
  w.telegram = { ...w.telegram, open: true, z: 2 }
  w.terminal = { ...w.terminal, open: true, z: 3 }
  return w
}
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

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

/**
 * The stage's art: a calm lake morning in warm sandstone and clay (--st-* in landing.css), drawn in
 * SVG with soft brushed edges (the grain lies over it). Light sky, a low
 * sun on the left, ranges fading into the haze, still water, a near shore.
 */
function StageArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--st-0)" }} />
          <stop offset="0.3" style={{ stopColor: "var(--st-1)" }} />
          <stop offset="0.52" style={{ stopColor: "var(--st-2)" }} />
          <stop offset="0.66" style={{ stopColor: "var(--st-3)" }} />
          <stop offset="1" style={{ stopColor: "var(--st-4)" }} />
        </linearGradient>
        <radialGradient id="st-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: "var(--st-5)" }} />
          <stop offset="0.3" style={{ stopColor: "var(--st-6)" }} stopOpacity="0.9" />
          <stop offset="0.65" style={{ stopColor: "var(--st-7)" }} stopOpacity="0.45" />
          <stop offset="1" style={{ stopColor: "var(--st-8)" }} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="st-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--st-9)" }} />
          <stop offset="1" style={{ stopColor: "var(--st-10)" }} />
        </linearGradient>
        <filter id="st-brush" x="-10%" y="-30%" width="120%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.03" numOctaves="3" seed="11" />
          <feDisplacementMap in="SourceGraphic" scale="42" />
        </filter>
      </defs>
      <rect width="1600" height="1000" fill="url(#st-sky)" />
      <circle cx="420" cy="560" r="330" fill="url(#st-sun)" />
      {/* Brushed clouds. */}
      <g filter="url(#st-brush)" opacity="0.8">
        <path d="M60 230 C 300 190, 540 210, 760 240 C 540 266, 280 270, 60 230 Z" style={{ fill: "var(--st-11)" }} opacity="0.7" />
        <path d="M920 150 C 1140 122, 1360 140, 1560 170 C 1360 190, 1120 194, 920 150 Z" style={{ fill: "var(--st-12)" }} opacity="0.65" />
        <path d="M720 380 C 980 350, 1260 366, 1500 396 C 1240 418, 960 420, 720 380 Z" style={{ fill: "var(--st-13)" }} opacity="0.6" />
      </g>
      {/* Ranges fading into the haze, nearer ones deeper. */}
      <g filter="url(#st-brush)">
        <path d="M-60 640 C 120 560, 260 520, 420 556 C 560 588, 640 500, 820 470 C 1000 440, 1120 530, 1260 512 C 1400 494, 1500 540, 1660 560 L 1660 720 L -60 720 Z" style={{ fill: "var(--st-14)" }} />
        <path d="M-60 690 C 160 620, 340 650, 520 628 C 700 606, 800 560, 980 590 C 1160 620, 1300 580, 1660 610 L 1660 740 L -60 740 Z" style={{ fill: "var(--st-15)" }} />
        <path d="M-60 720 C 200 690, 420 706, 700 700 C 980 694, 1260 680, 1660 692 L 1660 760 L -60 760 Z" style={{ fill: "var(--st-16)" }} />
      </g>
      {/* Still water with a few light strokes. */}
      <rect y="716" width="1600" height="300" fill="url(#st-water)" />
      <g filter="url(#st-brush)" opacity="0.55">
        <path d="M120 770 C 360 760, 620 764, 860 772 C 620 780, 360 782, 120 770 Z" style={{ fill: "var(--st-17)" }} />
        <path d="M300 820 C 560 812, 820 814, 1080 822 C 820 830, 560 832, 300 820 Z" style={{ fill: "var(--st-18)" }} />
      </g>
      {/* The near shore. */}
      <g filter="url(#st-brush)">
        <path d="M-60 900 C 260 860, 600 884, 940 900 C 1220 914, 1440 876, 1660 884 L 1660 1060 L -60 1060 Z" style={{ fill: "var(--st-19)" }} />
        <path d="M-60 950 C 320 922, 700 944, 1040 956 C 1300 966, 1480 940, 1660 946 L 1660 1060 L -60 1060 Z" style={{ fill: "var(--st-20)" }} />
      </g>
    </svg>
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
  // The round ends with the web console in Chrome, on the desktop stage only.
  const { idx, skin, shown, typing, animate, pick, sectionRef, paused, setPaused, play, interlude } = useHeroCycle({
    interlude: () => window.matchMedia("(min-width: 1024px)").matches,
  })
  const reduce = useReducedMotion()
  const [wins, setWins] = useState(initialWins)
  const winsRef = useRef(wins)
  winsRef.current = wins
  const [step, setStep] = useState(3)
  const [touched, setTouched] = useState(false)
  const [phoneHome, setPhoneHome] = useState(false)
  const [bounce, setBounce] = useState<Partial<Record<WinId, number>>>({})
  const stageRef = useRef<HTMLDivElement>(null)
  const winRefs = useRef<Partial<Record<WinId, HTMLDivElement | null>>>({})
  const dockRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const zTop = useRef(3)
  const prevIdx = useRef(idx)
  const userPick = useRef(false)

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

  /**
   * Window motion. Minimise is a genie into the app's dock icon (the window
   * narrows first, then pours down into it); restore and launch reverse it
   * out of the icon; close is a short fade and shrink.
   */
  // Each window's running motion, kept here and cancelled by hand: a
  // minimised window is hidden by its own style, never by a finished
  // animation left filling (Chrome can drop that from getAnimations() while
  // it still holds the window at opacity 0, so the next restore ended blank).
  const motion = useRef<Partial<Record<WinId, Animation>>>({})
  const stopMotion = (id: WinId) => {
    motion.current[id]?.cancel()
    motion.current[id] = undefined
  }
  const animateWin = (id: WinId, kind: "close" | "min" | "restore" | "launch") => {
    const el = winRefs.current[id]
    stopMotion(id)
    if (!el || reduce || !el.animate) return Promise.resolve()
    const run = (a: Animation) => {
      motion.current[id] = a
      return a.finished.then(
        () => {
          if (motion.current[id] === a) motion.current[id] = undefined
        },
        () => {}
      )
    }
    if (kind === "close") return run(el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.92)" }], { duration: 180, easing: EASE, fill: "forwards" }))
    const d = dockRefs.current[id]?.querySelector(".cl-dock-icon")?.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const dx = d ? d.left + d.width / 2 - (r.left + r.width / 2) : 0
    const dy = d ? d.top + d.height / 2 - (r.top + r.height / 2) : r.height
    const sx = d ? d.width / r.width : 0.06
    const sy = d ? d.height / r.height : 0.06
    const frames: Keyframe[] = [
      { opacity: 1, transform: "none", offset: 0 },
      { opacity: 1, transform: `translate(${dx * 0.18}px, ${dy * 0.42}px) scale(${0.62}, ${0.74})`, offset: 0.42 },
      { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, offset: 1 },
    ]
    if (kind === "min") {
      const a = el.animate(frames, { duration: 500, easing: "cubic-bezier(0.45, 0, 0.6, 1)", fill: "forwards" })
      motion.current[id] = a
      // Hide the window by style the moment the genie lands, then drop the
      // animation, so nothing is left holding it transparent.
      return a.finished.then(
        () => {
          if (motion.current[id] !== a) return
          el.style.visibility = "hidden"
          stopMotion(id)
        },
        () => {}
      )
    }
    el.style.visibility = ""
    const back = [...frames].reverse().map((f) => ({ ...f, offset: 1 - (f.offset as number) }))
    return run(el.animate(back, { duration: kind === "launch" ? 460 : 420, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }))
  }

  /** Open a window: bounce its icon and pour it out of the dock, restore it, or bring it to the front. */
  const show = (id: WinId) => {
    const cur = winsRef.current[id]
    focus(id)
    if (!cur.open) {
      setBounce((b) => ({ ...b, [id]: (b[id] ?? 0) + 1 }))
      patch(id, { open: true, min: false })
      requestAnimationFrame(() => animateWin(id, "launch"))
    } else if (cur.min || minning.current.has(id)) {
      // Minimised, or still pouring into the dock: come back out of it.
      minning.current.delete(id)
      stopMotion(id)
      patch(id, { min: false })
      requestAnimationFrame(() => animateWin(id, "restore"))
    }
  }
  const minning = useRef(new Set<WinId>())
  const minWin = async (id: WinId, byDemo = false) => {
    if (!byDemo) interact()
    minning.current.add(id)
    await animateWin(id, "min")
    // Reopened while it was on its way down: it stays open.
    if (!minning.current.delete(id)) return
    patch(id, { min: true })
  }
  const closeWin = async (id: WinId) => {
    interact()
    await animateWin(id, "close")
    patch(id, { open: false, min: false })
  }
  const zoomWin = (id: WinId) => {
    interact()
    setWins((w) => {
      const cur = w[id]
      return { ...w, [id]: cur.zoomed ? { ...cur, ...cur.zoomed, zoomed: null } : { ...cur, ...ZOOM, zoomed: { x: cur.x, y: cur.y, w: cur.w, h: cur.h } } }
    })
    focus(id)
  }

  // The demo switches apps the way you would: the last app goes down into
  // the dock, and the next one comes out of its icon (or back from the dock).
  // The terminal stays on top, so its log stays readable.
  useEffect(() => {
    const prev = SKINS[prevIdx.current].id
    const next = SKINS[idx].id
    prevIdx.current = idx
    if (prev === next) return
    if (userPick.current) {
      userPick.current = false
      return
    }
    const w = winsRef.current
    if (w[prev].open && !w[prev].min) minWin(prev, true)
    const t = setTimeout(() => {
      show(next)
      if (winsRef.current.terminal.open) focus("terminal")
    }, reduce ? 0 : 380)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs on the cycle's app change only
  }, [idx])

  // After the last chat app the demo opens the web console in Chrome for a
  // beat, then puts it back in the dock before the round starts again.
  const demoBrowser = useRef(false)
  useEffect(() => {
    if (interlude) {
      const cur = SKINS[idx].id
      if (winsRef.current[cur].open && !winsRef.current[cur].min) minWin(cur, true)
      const t = setTimeout(() => {
        demoBrowser.current = true
        show("browser")
        // As with the chat apps: the daemon's terminal stays on top at the corner.
        if (winsRef.current.terminal.open) focus("terminal")
      }, reduce ? 0 : 380)
      return () => clearTimeout(t)
    }
    if (demoBrowser.current) {
      demoBrowser.current = false
      const b = winsRef.current.browser
      if (b.open && !b.min) minWin("browser", true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the console beat starts or ends
  }, [interlude])

  /** Dock: focus an open window, restore a minimised one, or launch a closed one. */
  const launch = (id: WinId) => {
    interact()
    const i = SKINS.findIndex((s) => s.id === id)
    if (i >= 0 && i !== idx) {
      userPick.current = true
      pick(i)
    }
    show(id)
  }
  const reset = () => {
    ;(Object.keys(motion.current) as WinId[]).forEach(stopMotion)
    minning.current.clear()
    Object.values(winRefs.current).forEach((el) => el?.style.removeProperty("visibility"))
    setWins(initialWins())
    zTop.current = 3
    setTouched(false)
    setPaused(false)
  }

  // Drag by the app's own bar or rail (elements marked data-drag), inside the
  // stage. The desktop stage is not shown on phones.
  const drag = useRef<{ id: WinId; sx: number; sy: number; bx: number; by: number } | null>(null)
  const [dragging, setDragging] = useState<WinId | null>(null)
  const isHandle = (e: React.PointerEvent | React.MouseEvent) => {
    const t = e.target as HTMLElement
    return !!t.closest("[data-drag]") && !t.closest("button")
  }
  const onWinDown = (id: WinId) => (e: React.PointerEvent) => {
    if (winsRef.current[id].z !== zTop.current) focus(id)
    if (e.button !== 0 || !isHandle(e)) return
    interact()
    const w = winsRef.current[id]
    drag.current = { id, sx: e.clientX, sy: e.clientY, bx: w.x, by: w.y }
    setDragging(id)
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onWinMove = (e: React.PointerEvent) => {
    const d = drag.current
    const stage = stageRef.current?.getBoundingClientRect()
    if (!d || !stage) return
    const w = winsRef.current[d.id]
    const x = Math.min(100 - w.w, Math.max(0, d.bx + ((e.clientX - d.sx) / stage.width) * 100))
    const y = Math.min(90, Math.max(0, d.by + ((e.clientY - d.sy) / stage.height) * 100))
    patch(d.id, { x, y, zoomed: null })
  }
  const onWinUp = () => {
    drag.current = null
    setDragging(null)
  }

  const ids = Object.keys(wins) as WinId[]
  const anyOpen = ids.some((k) => wins[k].open && !wins[k].min)
  const isPaused = paused || reduce
  const lightsFor = (id: WinId, name: string) => <Lights name={name} onClose={() => closeWin(id)} onMin={() => minWin(id)} onZoom={() => zoomWin(id)} />

  const windowFrame = (id: WinId, body: React.ReactNode, label?: string) => {
    const w = wins[id]
    if (!w.open) return null
    return (
      <div
        key={id}
        data-win={id}
        ref={(el) => {
          winRefs.current[id] = el
        }}
        role={label ? "img" : undefined}
        aria-label={label}
        onPointerDown={onWinDown(id)}
        onPointerMove={onWinMove}
        onPointerUp={onWinUp}
        onPointerCancel={onWinUp}
        onDoubleClick={(e) => {
          if (isHandle(e)) zoomWin(id)
        }}
        className={cn(
          "@container absolute flex flex-col overflow-hidden rounded-[10px] shadow-[0_30px_70px_-20px_color-mix(in_srgb,var(--color-shade)_45%,transparent),0_0_0_0.5px_rgb(0_0_0/0.5),inset_0_0_0_0.5px_rgb(255_255_255/0.14)] select-none",
          w.min && "invisible",
          dragging !== id && "transition-[left,top,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        )}
        style={{ left: `${w.x}%`, top: `${w.y}%`, width: `${w.w}%`, height: `${w.h}%`, zIndex: Math.round(w.z) }}
      >
        {body}
      </div>
    )
  }

  const dockItems: DockItem[] = [
    ...SKINS.map((s) => ({ key: s.id, name: s.name, app: s.id, running: wins[s.id].open, bounce: bounce[s.id], onClick: () => launch(s.id) })),
    { key: "browser", name: "Google Chrome", app: "chrome" as const, running: wins.browser.open, bounce: bounce.browser, onClick: () => launch("browser") },
    { key: "terminal", name: "Terminal", app: "terminal" as const, running: wins.terminal.open, bounce: bounce.terminal, onClick: () => launch("terminal") },
  ]

  const openPhoneApp = (i: number) => {
    interact()
    setPhoneHome(false)
    if (i !== idx) pick(i)
  }

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-stretch px-5 pt-12 pb-[12vh] text-left sm:px-8 lg:pt-12 lg:pb-[14vh]">
        {/* Hero B5 (owner's pick): headline then the buttons on the left; on a
            desktop the right column holds the statement with the OS marks, and
            the install line sits level with the buttons, so both columns end
            on one line. Phones: headline, buttons, lead, reassurance. */}
        <div className="flex flex-col lg:grid lg:grid-cols-[auto_auto] lg:justify-between lg:gap-x-10">
          <Headline />
          <div className="hidden self-end pb-2 lg:block">
            <Statement />
            <ReassureOs className="mt-3" />
          </div>
          <Ctas />
          <div className="hidden h-11 items-center self-end lg:flex">
            <InstallLine />
          </div>
          <div className="lg:hidden">
            <Lead />
            <ReassureOs className="mt-3" />
          </div>
        </div>

        {/* The stage: on a desktop it fits the screen under the bar, with room above and below. */}
        <div
          ref={stageRef}
          className="relative mt-10 w-full self-center scroll-mt-[6.5rem] overflow-hidden rounded-[28px] text-left shadow-[0_40px_120px_-40px_color-mix(in_srgb,var(--color-shade)_35%,transparent)] max-lg:aspect-[9/14] max-lg:max-w-[440px] lg:mt-10 lg:aspect-[16/10] lg:h-[min(calc(100dvh-8.5rem),760px)] lg:w-auto lg:max-w-full"
          onDoubleClick={(e) => {
            if (e.target === e.currentTarget && !anyOpen) reset()
          }}
        >
          <StageArt />
          <svg aria-hidden="true" focusable="false" className="cl-grain pointer-events-none absolute inset-0 size-full">
            <filter id="cl-grain-noise">
              <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} stitchTiles="stitch" />
              <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0" />
            </filter>
            <rect width="100%" height="100%" filter="url(#cl-grain-noise)" />
          </svg>

          <div className="absolute top-2.5 right-2.5 z-[60] flex gap-1.5">
            {touched && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-scrim/45 px-3 text-[12px] font-medium text-white backdrop-blur-md transition-colors hover:bg-scrim/65 max-lg:hidden"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={isPaused ? "Play the demo" : "Pause the demo"}
              className="grid size-9 place-items-center rounded-full bg-scrim/45 text-white backdrop-blur-md transition-[background-color,transform] duration-200 hover:bg-scrim/65 active:scale-95 max-lg:size-8"
            >
              {isPaused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
            </button>
          </div>

          {/* Desktop. */}
          <div className="absolute inset-0 max-lg:hidden">
            {!anyOpen && (
              <div className="absolute inset-0 grid place-items-center pb-[12%] text-center">
                <p className="rounded-full bg-scrim/40 px-4 py-2 text-[13px] text-white backdrop-blur-md">Open an app from the dock</p>
              </div>
            )}

            {SKINS.map((s) => {
              const active = s.id === skin.id
              return windowFrame(
                s.id,
                <DesktopApp
                  app={s.id}
                  lines={active ? s.lines.slice(0, shown) : s.lines}
                  typing={active && typing}
                  fresh={active && animate}
                  lights={lightsFor(s.id, s.name)}
                />
              )
            })}

            {windowFrame(
              "terminal",
              <>
                <div data-drag="" className="relative flex h-8 shrink-0 cursor-default items-center bg-[#2a2a2c] px-3">
                  {lightsFor("terminal", "Terminal")}
                  <span className="pointer-events-none absolute inset-x-24 truncate text-center text-[12px] font-medium text-white/70">you@laptop: ~ — rantaiclaw daemon</span>
                </div>
                <div className="flex min-h-0 flex-1 flex-col bg-[#1c1c1c]">
                  <DaemonLog step={step} app={skin} />
                </div>
              </>,
              `Terminal: rantaiclaw daemon logs the ${skin.name} message as it is received and answered`
            )}

            {windowFrame(
              "browser",
              <>
                <ChromeBar drag title="RantaiClaw Console" url="127.0.0.1:3939" lights={lightsFor("browser", "Google Chrome")} />
                <div className="relative min-h-0 flex-1">{wins.browser.open && <ConsoleDemo active />}</div>
              </>
            )}

            <div className="absolute inset-x-0 bottom-[3%] z-[50] flex justify-center">
              <MacDock
                items={dockItems}
                refFor={(key, el) => {
                  dockRefs.current[key] = el
                }}
              />
            </div>
          </div>

          {/* Phones and tablets: a phone screen with the active chat app and an iOS-style dock. */}
          <div className="absolute inset-0 flex items-center justify-center px-5 pt-14 pb-5 lg:hidden">
            <div className="flex h-full w-full max-w-[320px] flex-col overflow-hidden rounded-[40px] bg-black shadow-[0_30px_70px_-20px_color-mix(in_srgb,var(--color-shade)_45%,transparent)] ring-[6px] ring-fg/85">
              <div className="relative flex h-9 shrink-0 items-center justify-between bg-black px-6 text-[13px] font-semibold text-white">
                <span>19:30</span>
                <span aria-hidden="true" className="absolute top-2 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-[#111]" />
                <span aria-hidden="true" className="text-[11px]">●●● 5G</span>
              </div>
              <div className="relative isolate min-h-0 flex-1 overflow-hidden">
                <div className="absolute inset-0 flex flex-col">
                  <StageArt />
                  <ul className="relative grid grid-cols-4 gap-x-2 gap-y-5 px-4 pt-8">
                    {SKINS.map((s, i) => (
                      <li key={s.id}>
                        <button type="button" tabIndex={phoneHome ? 0 : -1} onClick={() => openPhoneApp(i)} className="flex w-full flex-col items-center gap-1">
                          <AppIcon app={s.id} className="size-[52px]" />
                          <span className="text-[11px] font-medium text-fg">{s.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                {!phoneHome && (
                  // The app zooms out of its dock icon, as iOS opens an app.
                  <div
                    key={`${skin.id}-${play}`}
                    className={cn("absolute inset-0 flex flex-col", animate && "cl-ios-open")}
                    style={{ transformOrigin: `${(idx + 0.5) * 20}% 112%` }}
                  >
                    <ChatScreen app={skin.id} lines={skin.lines.slice(0, shown)} typing={typing} fresh={animate} className="min-h-0 flex-1" />
                  </div>
                )}
              </div>
              <div className="shrink-0 bg-black px-2 pt-2 pb-1">
                <div role="group" aria-label="Apps" className="flex items-end justify-between rounded-[26px] bg-white/[0.14] px-2.5 py-2 shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.2)] backdrop-blur-xl">
                  {SKINS.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => openPhoneApp(i)}
                      aria-label={s.name}
                      aria-current={!phoneHome && i === idx ? "true" : undefined}
                      className="rounded-[24%] transition-[filter] duration-75 active:brightness-[0.62]"
                    >
                      <AppIcon app={s.id} className="size-11 max-[379px]:size-10" />
                    </button>
                  ))}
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
