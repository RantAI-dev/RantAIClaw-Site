"use client"

import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/lib/hooks"

/**
 * The terminal UI, played in HTML instead of a screen recording: lighter
 * than the 2.5 MB video, readable on a phone (it wraps), and no one's real
 * machine in it. The screens follow the real TUI (README "Interactive TUI",
 * docs/pillars/3-tools-approvals.md): a bottom-pinned composer, a status
 * bar with provider:model and the approval preset, and the boxed inline
 * approval prompt with its y / F2 / n / Esc chips.
 *
 * Steps advance on a timer while the panel is visible; under reduced motion,
 * and before JavaScript runs, the finished session is shown.
 */

const ASK_1 = "summarize notes/q3-review.md in three bullets"
const REPLY_1 = [
  "Revenue beat plan by a small margin; churn is flat.",
  "Hiring is behind: two of five roles are filled.",
  "Biggest risk: the billing migration slips into Q4.",
]
const ASK_2 = "commit my notes as \"Q3 summary\""

// Steps: 0 boot, 1 typing ask 1, 2 tool read, 3..5 bullets, 6 typing ask 2, 7 sent, 8 approval, 9 approved, 10 done
const LAST = 10

export function TuiDemo({ active }: { active: boolean }) {
  const reduce = useReducedMotion()
  const [step, setStep] = useState(LAST)
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    if (!active || reduce) return
    setStep(0)
    setTyped(0)
  }, [active, reduce])

  useEffect(() => {
    if (!active || reduce || step >= LAST) {
      if (active && !reduce && step >= LAST) {
        const t = setTimeout(() => {
          setStep(0)
          setTyped(0)
        }, 6000)
        return () => clearTimeout(t)
      }
      return
    }
    // Typing steps type one character at a time; the others wait and move on.
    if (step === 1 || step === 6) {
      const text = step === 1 ? ASK_1 : ASK_2
      if (typed < text.length) {
        const t = setTimeout(() => setTyped((n) => n + 1), 28 + Math.random() * 40)
        return () => clearTimeout(t)
      }
      const t = setTimeout(() => {
        setTyped(0)
        setStep((s) => s + 1)
      }, 450)
      return () => clearTimeout(t)
    }
    const wait = [900, 0, 900, 500, 500, 900, 0, 800, 2200, 900][step] ?? 800
    const t = setTimeout(() => setStep((s) => s + 1), wait)
    return () => clearTimeout(t)
  }, [active, reduce, step, typed])

  const show = (n: number) => step >= n
  const composer = step === 1 ? ASK_1.slice(0, typed) : step === 6 ? ASK_2.slice(0, typed) : ""
  const msgs = step >= 10 ? 4 : step >= 6 ? 2 : step >= 2 ? 1 : 0

  return (
    <div className="flex h-full flex-col bg-[#1e1b1a] font-mono text-[11px] leading-[1.55] text-[#e9e2dc] sm:text-[12.5px] lg:text-[13.5px]">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-white/[0.06] px-3.5">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
        <span className="flex-1 text-center font-sans text-[12px] text-white/50">you@laptop: ~</span>
        <span className="w-12" />
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-hidden px-4 pt-4 pb-2 whitespace-pre-wrap sm:px-6">
        {/* The welcome block, as the real TUI prints it on start. */}
        <div className="mb-auto pb-2">
          <p>
            <span className="font-bold text-[#7cc4ff]">RantaiClaw</span>
            <span className="text-white/50">  v0.37.0-alpha</span>
          </p>
          <p className="mt-2 font-bold text-[#f5c26b]">Available Channels</p>
          <p className="text-white/55">  telegram, discord</p>
          <p className="mt-1 font-bold text-[#f5c26b]">Available Skills</p>
          <p className="text-[#7cc4ff]/85">  research-assistant, web-search, summarizer, meeting-notes</p>
          <p className="mt-1 text-white/50">Type a message or /help for commands.</p>
        </div>

        {msgs >= 1 && (
          <div className="cl-msg-in">
            <p>
              <span className="text-[#7cc4ff]">› you </span>
              {ASK_1}
            </p>
          </div>
        )}
        {show(2) && (
          <p className="cl-msg-in text-white/55">
            ✓ file_read <span className="text-white/65">notes/q3-review.md</span> · 2.1 KB
          </p>
        )}
        {show(3) && (
          <div className="cl-msg-in">
            <p className="text-[#ffb48a]">‹ atlas</p>
            <ul>
              {REPLY_1.map((r, i) =>
                show(3 + i) ? (
                  <li key={r} className="cl-msg-in">
                    <span className="text-white/50">• </span>
                    {r}
                  </li>
                ) : null
              )}
            </ul>
          </div>
        )}
        {show(7) && (
          <div className="cl-msg-in">
            <p>
              <span className="text-[#7cc4ff]">› you </span>
              {ASK_2}
            </p>
          </div>
        )}
        {show(9) && (
          <p className="cl-msg-in text-white/55">
            ✓ shell <span className="text-white/65">git commit -m &quot;Q3 summary&quot;</span> · approved for this session
          </p>
        )}
        {show(10) && (
          <p className="cl-msg-in">
            <span className="text-[#ffb48a]">‹ atlas </span>
            Committed as <span className="text-[#9be3b4]">4f2a1c9</span>.
          </p>
        )}
      </div>

      {/* The composer, or the approval prompt that replaces it. */}
      <div className="shrink-0 px-3 pb-2 sm:px-5">
        {step === 8 ? (
          <div className="cl-msg-in rounded-md border border-[#f5a524] px-3 py-2">
            <p className="text-[#f5c26b]">
              Approve shell · medium risk <span className="text-white/50">(from tui)</span>
            </p>
            <p className="mt-1 break-all text-white/85">git commit -m &quot;Q3 summary&quot;</p>
            <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-white/55">
              <span>
                <span className="rounded bg-[#f5a524] px-1 text-[#1e1b1a]">y</span> yes (session)
              </span>
              <span>
                <span className="rounded bg-white/15 px-1">F2</span> always
              </span>
              <span>
                <span className="rounded bg-white/15 px-1">n</span> no
              </span>
              <span>
                <span className="rounded bg-white/15 px-1">Esc</span> deny
              </span>
            </p>
          </div>
        ) : (
          <div className="rounded-md border border-[#7cc4ff]/50 px-3 py-2">
            <p className="text-[#7cc4ff]">$ you</p>
            <p className="min-h-[1.55em] break-all">
              {composer ? (
                <span>{composer}</span>
              ) : (
                <span className="text-white/50">Type a message… (Enter sends · /help for commands)</span>
              )}
              <span aria-hidden="true" className={cn("ml-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.15em] bg-[#e9e2dc]", !reduce && "cl-caret")} />
            </p>
          </div>
        )}
        <p className="mt-1.5 flex flex-wrap gap-x-3 text-white/55">
          <span className="text-[#7cc4ff]">$ minimax:MiniMax-M3</span>
          <span className="text-white/25">│</span>
          <span>{msgs} msgs</span>
          <span className="text-white/25">│</span>
          <span className="text-[#7cc4ff]">Manual</span>
          <span className="max-sm:hidden text-white/50">· Shift+Tab cycles autonomy</span>
        </p>
      </div>
    </div>
  )
}
