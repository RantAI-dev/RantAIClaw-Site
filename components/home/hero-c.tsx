"use client"

import { cn } from "@/lib/utils"
import { DISCORD_FONT, SLACK_FONT, SYSTEM_FONT, type SkinId } from "@/components/home/chat-skins"
import { AppIcon } from "@/components/home/app-icon"
import { Ctas, Dock, Headline, Lead, Reassure, Sky, useHeroCycle } from "@/components/home/hero-kit"

/**
 * Hero C, the conversation is the scene: replies from every app rise up
 * the dusk sky around a centred headline, each in its own app's dark
 * bubble, as if the agent were answering everywhere at once. The motion is
 * vertical only. On phones the stream is one calm column under the
 * buttons, never behind the words. Under reduced motion it stands still.
 */

type Msg = { app: SkinId; name: string; side: "in" | "out"; who?: string; text: string; time: string }

const MSGS: Msg[] = [
  { app: "telegram", name: "Telegram", side: "in", text: "Done. I'll message you here at 09:00 tomorrow.", time: "18:41" },
  { app: "slack", name: "Slack", side: "in", who: "Atlas", text: "3 pull requests merged. 1 is waiting on review.", time: "19:05" },
  { app: "whatsapp", name: "WhatsApp", side: "in", text: "Yes, 10:00 to 16:00. Want me to set the bike aside?", time: "19:18" },
  { app: "discord", name: "Discord", side: "in", who: "Atlas", text: "Settings → API keys → Rotate. [Help Center — API keys]", time: "18:52" },
  { app: "lark", name: "Lark", side: "in", who: "Atlas", text: "Ship v2 on the 14th. Rina owns the release notes.", time: "19:30" },
  { app: "telegram", name: "Telegram", side: "out", text: "Remind me to call the vet at 9 tomorrow", time: "18:41" },
  { app: "discord", name: "Discord", side: "out", who: "nadia", text: "how do I rotate my API key?", time: "18:52" },
  { app: "whatsapp", name: "WhatsApp", side: "out", text: "Hi! Are you open on Sunday?", time: "19:18" },
  { app: "slack", name: "Slack", side: "out", who: "Rina", text: "@Atlas what merged yesterday?", time: "19:05" },
  { app: "lark", name: "Lark", side: "out", who: "Mei", text: "What did we decide on Monday?", time: "19:30" },
]

const LOOK: Record<SkinId, { bg: string; out: string; fg: string; meta: string; font: string; radius: string }> = {
  telegram: { bg: "#182533", out: "#2b5278", fg: "#f5f5f5", meta: "#a6c6e6", font: SYSTEM_FONT, radius: "15px" },
  whatsapp: { bg: "#202c33", out: "#005c4b", fg: "#e9edef", meta: "#b4c7c3", font: SYSTEM_FONT, radius: "7.5px" },
  discord: { bg: "#313338", out: "#313338", fg: "#dbdee1", meta: "#b5bac1", font: DISCORD_FONT, radius: "8px" },
  slack: { bg: "#1a1d21", out: "#1a1d21", fg: "#d1d2d3", meta: "#ababad", font: SLACK_FONT, radius: "8px" },
  lark: { bg: "#2b2b2b", out: "#1c3466", fg: "#ebebeb", meta: "#a6a6a6", font: SYSTEM_FONT, radius: "8px" },
}

function Bubble({ m }: { m: Msg }) {
  const l = LOOK[m.app]
  return (
    <div className={cn("flex w-full flex-col gap-1", m.side === "out" ? "items-end" : "items-start")}>
      <span className="flex items-center gap-1.5 text-[11px] font-medium text-cream/70">
        <AppIcon app={m.app} className="size-4" />
        {m.name}
      </span>
      <div
        className="max-w-[260px] px-3 py-2 text-left text-[13.5px] leading-snug shadow-[0_10px_30px_-12px_rgb(0_0_0/0.6)]"
        style={{ background: m.side === "out" ? l.out : l.bg, color: l.fg, fontFamily: l.font, borderRadius: l.radius }}
      >
        {m.who && <p className="mb-0.5 text-[12px] font-semibold" style={{ color: m.who === "Atlas" ? "#f5a254" : l.fg }}>{m.who}</p>}
        <p>
          {m.text}
          <span className="ml-2 align-[-1px] text-[11px]" style={{ color: l.meta }}>
            {m.time}
          </span>
        </p>
      </div>
    </div>
  )
}

/** One rising column: the list twice, moved up by half its height, forever. */
function Stream({ msgs, duration, className, delay = 0 }: { msgs: Msg[]; duration: number; className?: string; delay?: number }) {
  return (
    <div className={cn("cl-stream-mask overflow-hidden", className)} aria-hidden="true">
      <div className="cl-rise flex flex-col gap-5" style={{ "--rise": `${duration}s`, animationDelay: `${delay}s` } as React.CSSProperties}>
        {[...msgs, ...msgs].map((m, i) => (
          <Bubble key={i} m={m} />
        ))}
      </div>
    </div>
  )
}

export function HeroC() {
  const { idx, skin, animate, pick, sectionRef, sunRef } = useHeroCycle()
  const left = MSGS.filter((_, i) => i % 2 === 0)
  const right = MSGS.filter((_, i) => i % 2 === 1)

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <Sky sunRef={sunRef} navDarkFrom="76%" sunClass="w-[150vw] left-[-25vw] top-[52%] max-w-none lg:w-[56vw] lg:left-[22vw] lg:top-[44%]" />

      {/* Desktop: two rising columns either side of the words. */}
      <div className="pointer-events-none absolute inset-x-0 top-16 bottom-[18vh] mx-auto hidden max-w-[1360px] justify-between px-8 xl:flex">
        <Stream msgs={left} duration={46} className="w-[270px]" />
        <Stream msgs={right} duration={52} delay={-12} className="w-[270px]" />
      </div>

      <div className="relative mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 pt-28 pb-[16vh] text-center sm:px-8 lg:min-h-[100svh] lg:justify-center lg:pt-24 lg:pb-[26vh]">
        <div className="lg:max-w-[600px]">
          <Headline skin={skin} animate={animate} align="center" />
          <Lead className="mx-auto" />
          <Ctas className="justify-center" />
          <Reassure wide="xl" />
          <Dock idx={idx} pick={pick} className="mx-auto mt-8" />
        </div>

        {/* Phone and tablet: one calm column under the buttons. */}
        <Stream msgs={MSGS} duration={70} className="mt-10 h-[340px] w-full max-w-[340px] xl:hidden" />
      </div>
    </section>
  )
}
