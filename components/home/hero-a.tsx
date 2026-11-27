"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Pause, Play } from "lucide-react"

import { cn } from "@/lib/utils"
import { withBase } from "@/lib/path"
import { ChatScreen } from "@/components/home/chat-skins"
import { SKINS } from "@/components/home/channel-skins"
import { AppIcon } from "@/components/home/app-icon"
import { Ctas, Headline, Lead, Reassure, Sky, useHeroCycle } from "@/components/home/hero-kit"

const ConsoleDemo = dynamic(() => import("@/components/home/console-demo").then((m) => m.ConsoleDemo), {
  ssr: false,
  loading: () => <div className="size-full bg-[#0b0f14]" />,
})

/**
 * Hero A, "a desktop with a dock": the headline above, and below it one
 * large stage painted in our dusk. On the stage sits the active chat app's
 * window (its own dark skin, under a desktop title bar) and, overlapping it
 * at the bottom right, a Terminal running `rantaiclaw daemon` that logs the
 * same message as it arrives and is answered: the chat happens in the app,
 * the agent runs on your machine. A dock holds the five chat apps, the
 * Terminal and the Console; the active one has a dot. Auto-cycles, with a
 * pause button in the stage's corner; still under reduced motion.
 *
 * On phones the stage holds a phone screen instead: the active chat app,
 * full screen, over an iOS-style dock of the five apps.
 */

type Front = "chat" | "terminal" | "console"

/** The daemon's real output: the startup lines (src/daemon/mod.rs) and the
 *  dispatch log lines (src/channels/dispatch.rs, tracing's default format). */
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

function TitleBar({ title, dark = true }: { title: string; dark?: boolean }) {
  return (
    <div className={cn("relative flex h-8 shrink-0 items-center gap-2 px-3", dark ? "bg-[#2a2a2c]" : "bg-[#ececec]")}>
      <span className="size-3 rounded-full bg-[#ff5f57]" />
      <span className="size-3 rounded-full bg-[#febc2e]" />
      <span className="size-3 rounded-full bg-[#28c840]" />
      <span className="absolute inset-x-16 truncate text-center text-[12px] font-medium text-white/70">{title}</span>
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

const DOCK_EXTRA = [
  { id: "terminal", name: "Terminal" },
  { id: "console", name: "Console" },
] as const

function TerminalIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-grid shrink-0 place-items-center rounded-[24%] bg-[#1c1c1c] font-mono font-bold text-[#7ee2b3] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]", className)}>
      <span className="text-[0.42em] leading-none">$_</span>
    </span>
  )
}

function ConsoleIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-grid shrink-0 place-items-center overflow-hidden rounded-[24%] bg-[#0b0f14] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the console's own mark (claw-ui public/rantaiclaw-mark.png) */}
      <img src={withBase("/home/v2/rantaiclaw-mark.png")} alt="" width={96} height={96} className="size-[64%]" />
    </span>
  )
}

export function HeroA() {
  const { idx, skin, shown, typing, animate, pick, sectionRef, sunRef, paused, setPaused, reduce, play } = useHeroCycle()
  const [front, setFront] = useState<Front>("chat")
  const [step, setStep] = useState(3) // daemon log lines for the current message

  // The daemon logs the message as the chat plays it: received, processing, reply.
  useEffect(() => {
    if (shown === 0) setStep(0)
    else if (shown === 1 && !typing) setStep(1)
    else if (typing) setStep(2)
    else if (shown >= 2) setStep(3)
  }, [shown, typing])

  const chooseChat = (i: number) => {
    setFront("chat")
    pick(i)
  }
  const chooseOther = (f: Front) => {
    setFront(f)
    setPaused(true)
  }
  const isPaused = paused || reduce

  const dockItems = (dot: string) => (
    <>
      {SKINS.map((s, i) => {
        const active = front === "chat" && i === idx
        return (
          <button key={s.id} type="button" onClick={() => chooseChat(i)} aria-pressed={active} aria-label={s.name} className="group relative flex flex-col items-center">
            <AppIcon app={s.id} className="size-11 max-[379px]:size-10 shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)] transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:scale-[1.18] motion-reduce:transition-none lg:size-12" />
            <span aria-hidden="true" className={cn("mt-1 size-1 rounded-full transition-opacity", dot, active ? "opacity-90" : "opacity-0")} />
          </button>
        )
      })}
    </>
  )

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <Sky sunRef={sunRef} navDarkFrom="80%" sunClass="w-[150vw] left-[-25vw] top-[40%] max-w-none lg:w-[70vw] lg:left-[15vw] lg:top-[30%]" />

      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 pt-28 pb-[14vh] text-center sm:px-8 lg:pt-32 lg:pb-[20vh]">
        <Headline skin={skin} animate={animate} align="center" />
        <Lead className="mx-auto" />
        <Ctas className="justify-center" />
        <Reassure wide="lg" />

        {/* The stage. */}
        <div className="relative mt-12 w-full overflow-hidden rounded-[28px] text-left shadow-[0_40px_120px_-40px_rgb(40_10_0/0.75)] max-lg:aspect-[9/14] max-lg:max-w-[440px] lg:mt-16 lg:aspect-[4/3] lg:max-w-[1120px] xl:aspect-[16/10]">
          <DuskArt />
          <div aria-hidden="true" className="cl-grain pointer-events-none absolute inset-0" />

          <button
            type="button"
            onClick={() => setPaused(!paused)}
            aria-label={isPaused ? "Play the demo" : "Pause the demo"}
            className="absolute top-2.5 right-2.5 z-40 grid size-9 place-items-center rounded-full max-lg:size-8 bg-[#1d120c]/45 text-white backdrop-blur-md transition-[background-color,transform] duration-200 hover:bg-[#1d120c]/65 active:scale-95"
          >
            {isPaused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
          </button>

          {/* Desktop: the chat app window, the daemon terminal over it, the dock. */}
          <div className="absolute inset-0 max-lg:hidden">
            <div
              key={front === "console" ? "console" : `${skin.id}-${play}`}
              className={cn(
                "cl-win-open absolute top-[5%] left-[5%] flex h-[76%] w-[54%] flex-col overflow-hidden rounded-[12px] shadow-[0_30px_70px_-20px_rgb(30_8_0/0.7),0_0_0_1px_rgb(0_0_0/0.25)]",
                front === "terminal" ? "z-10" : "z-20"
              )}
            >
              {front === "console" ? (
                <>
                  <TitleBar title="RantaiClaw Console" />
                  <div className="relative min-h-0 flex-1">
                    <ConsoleDemo active />
                  </div>
                </>
              ) : (
                <>
                  <TitleBar title={skin.name} />
                  <ChatScreen
                    app={skin.id}
                    lines={skin.lines.slice(0, shown)}
                    typing={typing}
                    fresh={animate}
                    className="min-h-0 flex-1"
                    // On the stage the conversation reads from the top and stops short of the terminal on the right.
                    listClass="justify-start pr-[11%]"
                  />
                </>
              )}
            </div>

            <div
              className={cn(
                "absolute top-[32%] right-[5%] flex h-[46%] w-[40%] flex-col overflow-hidden rounded-[12px] bg-[#1c1c1c] shadow-[0_30px_70px_-20px_rgb(20_5_0/0.75),0_0_0_1px_rgb(255_255_255/0.08)] transition-[transform] duration-300 ease-out",
                front === "terminal" ? "z-30 scale-[1.04]" : "z-20"
              )}
              role="img"
              aria-label={`Terminal: rantaiclaw daemon logs the ${skin.name} message as it is received and answered`}
            >
              <TitleBar title="you@laptop: ~ — rantaiclaw daemon" />
              <DaemonLog step={front === "console" ? 3 : step} app={skin} />
            </div>

            <div className="absolute inset-x-0 bottom-[3%] z-30 flex justify-center">
              <div role="group" aria-label="Dock" className="flex items-end gap-2.5 rounded-[22px] bg-white/30 px-3 pt-2.5 pb-1 shadow-[0_10px_30px_-10px_rgb(40_10_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.35)] backdrop-blur-xl">
                {dockItems("bg-[#1d120c]")}
                <span aria-hidden="true" className="mx-1 mb-3 h-9 w-px self-center bg-[#1d120c]/20" />
                {DOCK_EXTRA.map((d) => (
                  <button key={d.id} type="button" onClick={() => chooseOther(d.id)} aria-pressed={front === d.id} aria-label={d.name} className="group relative flex flex-col items-center">
                    {d.id === "terminal" ? (
                      <TerminalIcon className="size-12 text-[48px] shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)] transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:scale-[1.18] motion-reduce:transition-none" />
                    ) : (
                      <ConsoleIcon className="size-12 shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)] transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:scale-[1.18] motion-reduce:transition-none" />
                    )}
                    <span aria-hidden="true" className={cn("mt-1 size-1 rounded-full bg-[#1d120c] transition-opacity", front === d.id ? "opacity-90" : "opacity-0")} />
                  </button>
                ))}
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
              <div key={`${skin.id}-${play}`} className="cl-win-open flex min-h-0 flex-1 flex-col">
                <ChatScreen app={skin.id} lines={skin.lines.slice(0, shown)} typing={typing} fresh={animate} className="min-h-0 flex-1" />
              </div>
              <div className="shrink-0 bg-black px-2.5 pt-2 pb-3">
                <div role="group" aria-label="Apps" className="flex items-end justify-between rounded-[24px] bg-white/[0.14] px-2 pt-2 pb-1 backdrop-blur-xl">
                  {dockItems("bg-white")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
