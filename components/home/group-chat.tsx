"use client"

import { useEffect, useRef, useState } from "react"
import { RotateCcw } from "lucide-react"

import { cn } from "@/lib/utils"
import { useReducedMotion, useSeen } from "@/lib/hooks"
import { TelegramWindow, TgAvatar, TgBubble, TgServicePill, type ChatLine } from "@/components/home/chat-skins"

/**
 * S2's demo: a Telegram group in Telegram's own look. A guest asks for a
 * shell command and is refused; the owner asks, and the bot posts the
 * approval request the product really sends (src/channels/approval_relay.rs,
 * `format_tool_approval_message`). RantAI Claw's Telegram channel has no
 * inline-keyboard buttons for this: approval is a text reply, so the visitor
 * answers by sending `/approve shell` or `/deny shell`, and the bot answers
 * with the product's own acknowledgement (`resolve_tool`).
 *
 * The opening is in the HTML, so without JavaScript the story still reads;
 * with it, the lines arrive one by one once the window is on screen.
 */

const code = (t: string) => <code className="font-mono text-[0.92em]">{t}</code>

const DANA = { text: "D", from: "#82b1ff", to: "#665fff" }
const ATLAS = { text: "A", from: "#ffcd6a", to: "#ffa85c" }

const OPENING: ChatLine[] = [
  { side: "in", name: "Dana", nameColor: "#8544d6", avatar: DANA, body: "@atlas restart the api server", time: "20:14" },
  { side: "in", name: "Atlas", nameColor: "#ce671b", avatar: ATLAS, body: "Only an owner can run that, Dana. I left it alone.", time: "20:14" },
  { side: "out", body: "@atlas go ahead, restart it", time: "20:16" },
  {
    side: "in",
    name: "Atlas",
    nameColor: "#ce671b",
    avatar: ATLAS,
    time: "20:16",
    body: (
      <>
        🔧 The agent wants to run the {code("shell")} tool — {code("systemctl restart api")}.
        <br />
        Request {code("4c1b7e")}.
        <br />
        Reply with one of:
        <br />• {code("/approve shell")} — allow this call
        <br />• {code("/approve 4c1b7e")} — answer this exact request
        <br />• {code("/deny shell")} — reject it
        <br />
        No deadline — this waits until it is answered.
      </>
    ),
  },
]

type Answer = "approve" | "deny"

const REPLIES: Record<Answer, ChatLine[]> = {
  approve: [
    { side: "out", body: "/approve shell", time: "20:17" },
    { side: "in", name: "Atlas", nameColor: "#ce671b", avatar: ATLAS, body: <>✅ Approved {code("shell")} for one call only — the agent will run it now.</>, time: "20:17" },
    { side: "in", name: "Atlas", nameColor: "#ce671b", avatar: ATLAS, body: "Done. The api service restarted and is answering again.", time: "20:17" },
  ],
  deny: [
    { side: "out", body: "/deny shell", time: "20:17" },
    { side: "in", name: "Atlas", nameColor: "#ce671b", avatar: ATLAS, body: <>🚫 Denied {code("shell")}. The tool call will fail.</>, time: "20:17" },
  ],
}

/** Mark the last bubble of each run, where Telegram shows the avatar and tail. */
function withRuns(lines: ChatLine[]): ChatLine[] {
  return lines.map((l, i) => {
    const next = lines[i + 1]
    const sameNext = next && next.side === l.side && next.name === l.name
    return { ...l, last: !sameNext }
  })
}

export function GroupChat() {
  const reduce = useReducedMotion()
  const { ref, seen } = useSeen<HTMLDivElement>(0.35)
  const [count, setCount] = useState(OPENING.length)
  const [started, setStarted] = useState(false)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState(0) // how many reply lines are shown
  const [run, setRun] = useState(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const clear = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  useEffect(() => {
    if (!seen || reduce) return
    setStarted(true)
    setCount(0)
    const t = OPENING.map((_, i) => setTimeout(() => setCount(i + 1), 300 + i * 1100))
    return () => t.forEach(clearTimeout)
  }, [seen, reduce, run])

  useEffect(() => clear, [])

  const respond = (a: Answer) => {
    if (answer) return
    clear()
    setAnswer(a)
    const text = REPLIES[a][0].body as string
    if (reduce) {
      setSent(REPLIES[a].length)
      return
    }
    // Type the command into Telegram's composer, send it, then the bot answers.
    for (let i = 1; i <= text.length; i++) timers.current.push(setTimeout(() => setDraft(text.slice(0, i)), i * 45))
    const typedAt = text.length * 45 + 250
    timers.current.push(setTimeout(() => { setDraft(""); setSent(1) }, typedAt))
    REPLIES[a].slice(1).forEach((_, i) => timers.current.push(setTimeout(() => setSent(i + 2), typedAt + 900 + i * 1000)))
  }

  const replay = () => {
    clear()
    setAnswer(null)
    setSent(0)
    setDraft("")
    setRun((r) => r + 1)
  }

  const lines = withRuns([...OPENING.slice(0, count), ...(answer ? REPLIES[answer].slice(0, sent) : [])])
  const botTyping = started && !reduce && ((count < OPENING.length && (count === 1 || count === 3)) || (answer !== null && sent > 0 && sent < REPLIES[answer].length))
  const ready = count >= OPENING.length

  return (
    <div ref={ref}>
      <div className="overflow-hidden rounded-[22px] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)]">
        <TelegramWindow
          className="h-[540px] sm:h-[560px]"
          title="ops-team"
          subtitle="3 members"
          typing={botTyping ? "Atlas is typing…" : null}
          avatar={<TgAvatar text="O" from="#72d5fd" to="#2a9ef1" size={40} />}
          draft={draft || undefined}
        >
          <ol aria-live="polite" className="flex min-h-0 flex-1 flex-col justify-end gap-1 overflow-hidden px-2.5 pt-3 pb-2">
            <TgServicePill>Today</TgServicePill>
            {lines.map((l, i) => (
              <TgBubble key={`${run}-${i}`} line={l} group fresh={started} />
            ))}
          </ol>
        </TelegramWindow>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 max-lg:justify-center">
        <span className="text-[13px] text-cream/60">Reply as the owner:</span>
        {(["approve", "deny"] as const).map((a) => (
          <button
            key={a}
            type="button"
            disabled={!ready || !!answer}
            onClick={() => respond(a)}
            className={cn(
              "inline-flex h-10 items-center rounded-full px-4 font-mono text-[13px] transition-[background-color,border-color,transform,opacity] duration-200 active:scale-[0.97] disabled:cursor-default disabled:opacity-45",
              a === "approve" ? "bg-ember-deep text-white hover:bg-ember-deeper" : "border border-cream/20 text-cream hover:border-cream/35 hover:bg-cream/[0.06]"
            )}
          >
            /{a} shell
          </button>
        ))}
        {answer && sent >= REPLIES[answer].length && (
          <button
            type="button"
            onClick={replay}
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[13px] text-cream/75 transition-[background-color,color] duration-200 hover:bg-cream/[0.07] hover:text-cream"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Replay
          </button>
        )}
      </div>
    </div>
  )
}
