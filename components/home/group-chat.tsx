"use client"

import { useEffect, useState } from "react"
import { Bot, RotateCcw, ShieldAlert, ShieldX, Users } from "lucide-react"

import { cn } from "@/lib/utils"
import { si_telegram } from "@/lib/brand-paths"
import { useReducedMotion, useSeen } from "@/lib/hooks"
import { BrandGlyph } from "@/components/home/shared"

/**
 * S2's demo: one group chat, two people, one agent. A guest asks for a
 * shell command and is refused outright; the owner asks and gets an
 * approval prompt, which the visitor answers. It follows the README's
 * "Caller identity" and "Hygiene at the gate": guests have a hard ceiling
 * that is never escalated, owners approve, and a deny cancels the turn.
 *
 * Lines 1–4 are in the HTML, so without JavaScript the story still reads;
 * with it they arrive one by one once the window is on screen.
 */

type Msg =
  | { kind: "text"; who: "dana" | "you" | "atlas"; text: string; time: string; tag?: { icon: "guest" | "ok"; text: string } }
  | { kind: "approval"; time: string }

const OPENING: Msg[] = [
  { kind: "text", who: "dana", text: "@atlas restart the api server", time: "20:14" },
  {
    kind: "text",
    who: "atlas",
    text: "Only an owner can run that, Dana. I left it alone.",
    time: "20:14",
    tag: { icon: "guest", text: "Guest · shell refused" },
  },
  { kind: "text", who: "you", text: "@atlas go ahead, restart it", time: "20:16" },
  { kind: "approval", time: "20:16" },
]

const PEOPLE = {
  dana: { name: "Dana", color: "#7b6cd9", role: "guest" },
  you: { name: "You", color: "#2f8f6b", role: "owner" },
  atlas: { name: "Atlas", color: "#c2410c", role: "agent" },
} as const

function Line({ m, onAnswer, answered, fresh }: { m: Msg; onAnswer: (a: "approve" | "deny") => void; answered: boolean; fresh: boolean }) {
  if (m.kind === "approval") {
    return (
      <li className={cn("flex gap-3", fresh && "cl-msg-in")}>
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full text-white" style={{ background: PEOPLE.atlas.color }}>
          <Bot className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-[#ffb48a]">
            Atlas <span className="ml-1 text-[11px] font-normal text-cream/55">{m.time}</span>
          </p>
          <div className="mt-1 max-w-[22rem] rounded-2xl rounded-tl-md bg-panel-3 p-3">
            <p className="flex items-center gap-2 text-[13px] font-medium text-[#ffcf9e]">
              <ShieldAlert aria-hidden="true" className="size-4" />
              Needs your approval
            </p>
            <p className="mt-2 rounded-lg bg-night/70 px-2.5 py-2 font-mono text-[12.5px] break-all text-cream/90">systemctl restart api</p>
            <p className="mt-2 text-[12px] text-cream/65">High risk · reply /approve or /deny</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={answered}
                onClick={() => onAnswer("approve")}
                className="h-10 flex-1 rounded-full bg-ember-deep text-[13px] font-medium text-white transition-[background-color,transform,opacity] duration-200 hover:bg-ember-deeper active:scale-[0.97] disabled:cursor-default disabled:opacity-40"
              >
                Approve
              </button>
              <button
                type="button"
                disabled={answered}
                onClick={() => onAnswer("deny")}
                className="h-10 flex-1 rounded-full border border-cream/15 text-[13px] font-medium text-cream transition-[background-color,border-color,transform,opacity] duration-200 hover:border-cream/30 hover:bg-cream/[0.06] active:scale-[0.97] disabled:cursor-default disabled:opacity-40"
              >
                Deny
              </button>
            </div>
          </div>
        </div>
      </li>
    )
  }
  const p = PEOPLE[m.who]
  return (
    <li className={cn("flex gap-3", fresh && "cl-msg-in")}>
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full text-[12px] font-semibold text-white" style={{ background: p.color }}>
        {m.who === "atlas" ? <Bot className="size-4" /> : p.name[0]}
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold" style={{ color: m.who === "atlas" ? "#ffb48a" : "#f7efe8" }}>
          {p.name}
          {m.who !== "atlas" && (
            <span className={cn("ml-1.5 rounded px-1.5 py-px text-[10px] font-medium", p.role === "owner" ? "bg-[#2f8f6b]/25 text-[#8fe0bd]" : "bg-cream/10 text-cream/55")}>
              {p.role}
            </span>
          )}
          <span className="ml-1.5 text-[11px] font-normal text-cream/55">{m.time}</span>
        </p>
        <p className="mt-0.5 text-[14px] leading-snug text-cream/90">{m.text}</p>
        {m.tag && (
          <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-cream/[0.06] px-2 py-1 text-[12px] text-cream/55">
            {m.tag.icon === "guest" ? <ShieldX aria-hidden="true" className="size-3.5" /> : null}
            {m.tag.text}
          </p>
        )}
      </div>
    </li>
  )
}

export function GroupChat() {
  const reduce = useReducedMotion()
  const { ref, seen } = useSeen<HTMLDivElement>(0.35)
  const [count, setCount] = useState(OPENING.length) // SSR: the whole opening
  const [started, setStarted] = useState(false)
  const [answer, setAnswer] = useState<null | "approve" | "deny">(null)
  const [reply, setReply] = useState(false)
  const [run, setRun] = useState(0)

  // Play the opening in once the window is on screen.
  useEffect(() => {
    if (!seen || reduce) return
    setStarted(true)
    setCount(0)
    const timers = OPENING.map((_, i) => setTimeout(() => setCount(i + 1), 300 + i * 1100))
    return () => timers.forEach(clearTimeout)
  }, [seen, reduce, run])

  useEffect(() => {
    if (!answer) return
    if (reduce) {
      setReply(true)
      return
    }
    const t = setTimeout(() => setReply(true), 900)
    return () => clearTimeout(t)
  }, [answer, reduce])

  const msgs: Msg[] = OPENING.slice(0, count)
  if (answer) msgs.push({ kind: "text", who: "you", text: answer === "approve" ? "/approve" : "/deny", time: "20:16" })
  if (answer && reply)
    msgs.push(
      answer === "approve"
        ? { kind: "text", who: "atlas", text: "Done. The api service restarted and is answering again.", time: "20:16" }
        : { kind: "text", who: "atlas", text: "Cancelled. Nothing ran, and I won't try another way.", time: "20:16" }
    )
  const waiting = count < OPENING.length && started && !reduce
  const nextIsAgent = waiting && (count === 1 || count === 3)

  const replay = () => {
    setAnswer(null)
    setReply(false)
    setRun((r) => r + 1)
  }

  return (
    <div ref={ref} className="flex h-[520px] flex-col overflow-hidden rounded-[24px] bg-panel">
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-cream/[0.06] px-4">
        <span aria-hidden="true" className="grid size-8 place-items-center rounded-[28%] bg-[#26A5E4] text-white">
          <BrandGlyph path={si_telegram} className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-cream">ops-team</p>
          <p className="flex items-center gap-1 truncate text-[12px] text-cream/55">
            <Users aria-hidden="true" className="size-3" /> Telegram group · 3 members
          </p>
        </div>
        {answer && reply && (
          <button
            type="button"
            onClick={replay}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] text-cream/70 transition-[background-color,color] duration-200 hover:bg-cream/[0.07] hover:text-cream"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Replay
          </button>
        )}
      </div>
      <ol aria-live="polite" className="flex min-h-0 flex-1 flex-col justify-end gap-4 overflow-hidden px-4 pt-6 pb-5">
        {msgs.map((m, i) => (
          <Line key={`${run}-${i}`} m={m} answered={!!answer} onAnswer={setAnswer} fresh={started} />
        ))}
        {nextIsAgent && (
          <li aria-hidden="true" className="flex items-center gap-3 pl-11">
            <span className="cl-typing inline-flex gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 rounded-full bg-cream/40" />
              ))}
            </span>
          </li>
        )}
      </ol>
      <div aria-hidden="true" className="px-3 pb-3">
        <span className="flex h-10 items-center rounded-full bg-cream/[0.05] px-4 text-[13px] text-cream/55">Message ops-team</span>
      </div>
    </div>
  )
}
