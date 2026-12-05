"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Check, FileText, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { LINKS, PROVIDER_COUNT } from "@/lib/site"
import { useReducedMotion, useSeen } from "@/lib/hooks"
import {
  si_anthropic,
  si_baidu,
  si_bytedance,
  si_cloudflare,
  si_githubcopilot,
  si_lmstudio,
  si_opencode,
  si_ovh,
  si_vercel,
  si_zdotai,
  si_deepseek,
  si_googlegemini,
  si_minimax,
  si_mistralai,
  si_moonshotai,
  si_nvidia,
  si_ollama,
  si_openrouter,
  si_perplexity,
  si_qwen,
} from "@/lib/brand-paths"
import { BrandGlyph, SectionHead, Tip } from "@/components/home/shared"
import { Doodles, TG, TelegramWindow, TgAvatar, TgBubble, tgVars } from "@/components/home/chat-skins"

/**
 * S5 — models and knowledge, two cards side by side.
 * Providers: docs/reference/providers.md (32 catalog rows, `custom:`
 * endpoints) and `reliability.fallback_providers` (each fallback is tried in
 * order and answers with its own key). Knowledge: docs/reference/kb.md and
 * src/kb/: ingest → chunks → a local sqlite-vec index → retrieval → the
 * answer cites `[Document Title — Section]` (src/kb/retrieve/format.rs).
 */

/**
 * Two rows of marks that drift past in opposite directions, so the card reads
 * as "many" at a glance. Every mark is a provider in the catalog
 * (content/reference/providers.mdx) with a Simple Icons mark; the rest are
 * named in the text beside it.
 */
const ROWS = [
  [
    { name: "Anthropic", path: si_anthropic, hex: "#d4a27f" },
    { name: "Google Gemini", path: si_googlegemini, hex: "#8E75B2" },
    { name: "OpenRouter", path: si_openrouter, hex: "#64748b" },
    { name: "Mistral AI", path: si_mistralai, hex: "#FA520F" },
    { name: "DeepSeek", path: si_deepseek, hex: "#5786FE" },
    { name: "GitHub Copilot", path: si_githubcopilot, hex: "#0b1026" },
    { name: "Qwen", path: si_qwen, hex: "#7c6cf6" },
    { name: "Vercel", path: si_vercel, hex: "#0b1026" },
    { name: "NVIDIA NIM", path: si_nvidia, hex: "#76B900" },
    { name: "Z.ai", path: si_zdotai, hex: "#2D2D2D" },
  ],
  [
    { name: "Ollama", path: si_ollama, hex: "#0b1026" },
    { name: "Moonshot AI", path: si_moonshotai, hex: "#0b1026" },
    { name: "MiniMax", path: si_minimax, hex: "#E73562" },
    { name: "Perplexity", path: si_perplexity, hex: "#1FB8CD" },
    { name: "Cloudflare", path: si_cloudflare, hex: "#F38020" },
    { name: "LM Studio", path: si_lmstudio, hex: "#0b1026" },
    { name: "Baidu Qianfan", path: si_baidu, hex: "#2932E1" },
    { name: "OpenCode", path: si_opencode, hex: "#0b1026" },
    { name: "ByteDance Doubao", path: si_bytedance, hex: "#3C8CFF" },
    { name: "OVHcloud", path: si_ovh, hex: "#123F6D" },
  ],
]

/**
 * The wall pauses while the pointer is on it (so a tooltip can be read) and
 * while it is off screen; under reduced motion it stands still. The top
 * padding is room for the first row's tooltips inside the clipped box.
 */
function ProviderWall() {
  const { ref, visible } = useSeen<HTMLDivElement>(0)
  return (
    <div
      ref={ref}
      className="group/wall -mt-10 overflow-hidden pt-10 [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]"
      style={{ "--play": visible ? "running" : "paused" } as React.CSSProperties}
    >
      <ul aria-label="Some of the supported providers" className="sr-only">
        {ROWS.flat().map((m) => (
          <li key={m.name}>{m.name}</li>
        ))}
      </ul>
      <div aria-hidden="true" className="flex flex-col gap-2">
        {ROWS.map((row, r) => (
          <div
            key={r}
            className={cn("cl-marquee flex w-max gap-2 pr-2", r === 1 && "cl-marquee-rev")}
          >
            {[...row, ...row].map((m, i) => (
              <Tip key={`${m.name}-${i}`} label={m.name}>
                <span className="group grid h-12 w-16 place-items-center sm:h-16 sm:w-[84px]">
                  <span
                    className="text-fg/60 transition-[color,transform] duration-200 ease-out group-hover:scale-110 group-hover:[color:var(--hex)] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    style={{ "--hex": m.hex } as React.CSSProperties}
                  >
                    <BrandGlyph path={m.path} className="size-6 sm:size-7" />
                  </span>
                </span>
              </Tip>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Steps the loops walk through; each demo holds its last step under reduced motion and before hydration. */
function useLoop(steps: number[], visible: boolean, reduce: boolean) {
  const last = steps.length
  const [phase, setPhase] = useState(last)
  useEffect(() => {
    if (!visible || reduce) return
    let cancelled = false
    const timers: ReturnType<typeof setTimeout>[] = []
    const run = () => {
      setPhase(0)
      let t = 0
      steps.forEach((d, i) => {
        t += d
        timers.push(setTimeout(() => !cancelled && setPhase(i + 1), t))
      })
      timers.push(setTimeout(() => !cancelled && run(), t + 3600))
    }
    run()
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [visible, reduce]) // eslint-disable-line react-hooks/exhaustive-deps
  return phase
}

/**
 * A chat panel that is always the size of its finished conversation (an
 * invisible copy holds the space), with the live messages anchored to the
 * bottom like a real chat: it never jumps, and it is never half empty.
 */
function ChatStage({ items, shown }: { items: React.ReactNode[]; shown: number }) {
  // Telegram's Day theme, like the group chat above.
  return (
    <div className="relative isolate overflow-hidden rounded-2xl" style={tgVars("day")}>
      <Doodles stroke={TG.doodle("day")} />
      <div aria-hidden="true" className="invisible flex flex-col gap-1.5 p-3">
        {items.map((it, i) => (
          <div key={i}>{it}</div>
        ))}
      </div>
      <ol className="absolute inset-0 flex flex-col justify-end gap-1.5 p-3">
        {items.slice(0, shown).map((it, i) => (
          <li key={i} className="cl-msg-in">
            {it}
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Fallback                                                            */
/* ------------------------------------------------------------------ */

const CHAIN = [
  { name: "Anthropic", path: si_anthropic, hex: "#d4a27f" },
  { name: "OpenRouter", path: si_openrouter, hex: "#64748b" },
  { name: "Ollama · local", path: si_ollama, hex: "#0b1026" },
]

/** The fallback order, top to bottom, with the message travelling down it. */
function FallbackList({ phase, card }: { phase: number; card?: boolean }) {
  const dotRow = phase <= 2 ? 0 : 1
  const dotOn = phase === 1 || phase === 3
  return (
    <div className={cn("relative", card ? "rounded-[8px] bg-white p-2.5 shadow-[0_1px_2px_color-mix(in_srgb,var(--color-fg)_6%,transparent),0_10px_28px_-14px_color-mix(in_srgb,var(--color-fg)_22%,transparent)]" : "rounded-2xl bg-page/60 p-3")}>
      <p className="mb-2 px-1 text-[12px] text-fg/60">Fallback order</p>
      <ol className="relative space-y-2">
        {/* The route through the providers, and the travelling message. */}
        <span aria-hidden="true" className="absolute top-6 bottom-6 left-[21px] w-px bg-fg/12" />
        <span
          aria-hidden="true"
          className={cn("absolute left-[17px] z-10 size-[9px] rounded-full bg-accent shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-accent)_28%,transparent)] transition-[top,opacity] duration-700 ease-in-out", dotOn ? "opacity-100" : "opacity-0")}
          style={{ top: `calc(${dotRow} * (3rem + 0.5rem) + 1.5rem - 4.5px)` }}
        />
        {CHAIN.map((p, i) => {
          const failed = i === 0 && phase >= 2
          const asking = (i === 0 && phase === 1) || (i === 1 && phase === 3)
          const answered = i === 1 && phase >= 4
          return (
            <li
              key={p.name}
              className={cn(
                "relative flex h-12 items-center gap-3 rounded-xl px-2 transition-[background-color,box-shadow] duration-300",
                answered ? "bg-ok-bg shadow-[inset_0_0_0_1px_var(--color-ok-ring)]" : failed ? "bg-[#d92d20]/[0.06]" : asking ? "bg-fg/[0.08]" : "bg-fg/[0.03]"
              )}
            >
              <span
                aria-hidden="true"
                className={cn("relative z-20 grid size-7 shrink-0 place-items-center rounded-lg bg-card-3 transition-opacity duration-300", failed && "opacity-60")}
                style={{ color: p.hex }}
              >
                <BrandGlyph path={p.path} className="size-4" />
              </span>
              {/* The name never truncates; the status sits under it. */}
              <span className="min-w-0 flex-1">
                <span className={cn("block text-[13.5px] leading-tight font-medium whitespace-nowrap", failed ? "text-fg/60 line-through decoration-[#d92d20]/60" : "text-fg")}>{p.name}</span>
                <span className={cn("mt-0.5 flex items-center gap-1 text-[11.5px] leading-tight whitespace-nowrap", failed ? "text-[#b42318]" : answered ? "text-ok" : "text-fg/60")}>
                  {failed ? (
                    <>
                      <X aria-hidden="true" className="size-3" />
                      429 · rate limited
                    </>
                  ) : answered ? (
                    <>
                      <Check aria-hidden="true" className="size-3" />
                      answered
                    </>
                  ) : asking ? (
                    "asking…"
                  ) : i === 2 ? (
                    "next in line"
                  ) : (
                    "waiting"
                  )}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const FB_Q = "Summarize today's tickets"
const FB_A = "12 new, 3 urgent. The urgent ones are all about login."

/**
 * One message travels: the question leaves the chat, Anthropic answers 429
 * and the path breaks, the message reroutes to OpenRouter, which answers,
 * and the reply lands back in the chat. Ollama waits as the next in line.
 * Desktop and tablet: the same composition as the knowledge-base card, a
 * Telegram window with the fallback order beside it. Phone: stacked.
 * 1 asking Anthropic · 2 Anthropic failed · 3 asking OpenRouter · 4 OpenRouter answered · 5 reply in chat
 */
function FallbackDemo() {
  const reduce = useReducedMotion()
  const { ref, visible } = useSeen<HTMLDivElement>(0.4)
  const phase = useLoop([600, 1000, 900, 1000, 700], visible, reduce)
  const replied = phase >= 5
  const typing = phase >= 1 && phase <= 4 ? "typing…" : null

  return (
    <div
      ref={ref}
      role="img"
      aria-label="A Telegram chat asks Claw to summarize today's tickets. Anthropic answers 429, rate limited, so the message goes to OpenRouter, the next in the fallback order, which answers. Ollama is next in line."
    >
      <div className="relative mx-auto h-[340px] w-full max-w-[504px] max-sm:hidden">
        <TelegramWindow
          desktop
          theme="day"
          title="Claw"
          subtitle="bot"
          typing={typing}
          avatar={<TgAvatar text="C" from="#72d5fd" to="#2a9ef1" size={38} />}
          className="absolute top-0 left-0 z-[1] h-full w-[58%] rounded-[10px] shadow-[0_1px_2px_color-mix(in_srgb,var(--color-fg)_5%,transparent)]"
        >
          <div className="relative flex min-h-0 flex-1 flex-col justify-end gap-1.5 px-2.5 pt-2.5 pb-1.5">
            <span className="mb-auto self-center rounded-full bg-[var(--tg-pill)] px-2.5 py-0.5 text-[13px] leading-[1.4] font-medium text-[var(--tg-pill-fg)]">Today</span>
            <TgBubble asDiv line={{ side: "out", body: FB_Q, time: "21:02" }} />
            <div className={cn("transition-[opacity,transform] duration-300", EASE, replied ? "opacity-100" : "translate-y-2 scale-[0.985] opacity-0")}>
              <TgBubble asDiv line={{ side: "in", body: FB_A, time: "21:02" }} />
            </div>
          </div>
        </TelegramWindow>
        <div className="absolute top-[34px] right-0 z-[2] w-[45%]">
          <FallbackList phase={phase} card />
        </div>
      </div>

      <div className="grid gap-3 sm:hidden">
        <ChatStage
          shown={replied ? 2 : 1}
          items={[
            <TgBubble key="q" asDiv line={{ side: "out", body: FB_Q, time: "21:02" }} />,
            <TgBubble key="a" asDiv line={{ side: "in", body: FB_A, time: "21:02" }} />,
          ]}
        />
        <FallbackList phase={phase} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Knowledge base                                                      */
/* ------------------------------------------------------------------ */

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]"

/** The page of refund-policy.pdf the answer came from; the cited sentence is highlighted. */
function DocPage({ hl, markRef, big }: { hl: boolean; markRef?: React.Ref<HTMLElement>; big?: boolean }) {
  return (
    <>
      <div className={cn("flex items-center gap-1.5 bg-[#fafaf8]", big ? "h-9 px-4 text-[13px] font-medium text-fg" : "h-[30px] px-2.5 text-[11.5px] text-fg/60")}>
        <FileText aria-hidden="true" className={cn("shrink-0 text-[#c2413b]", big ? "size-3.5" : "size-[13px]")} />
        refund-policy.pdf
        {big && <span className="text-[12.5px] font-normal text-fg/60">· Returns</span>}
      </div>
      <div className={cn("[mask-image:linear-gradient(#000_70%,transparent)]", big ? "px-4 pt-1" : "px-3.5 pt-3 pb-3.5")}>
        <p className={cn("font-medium tracking-[-0.01em] text-fg", big ? "text-[15px]" : "text-[13px]")}>Refund Policy</p>
        <p className={cn("mt-2.5 mb-1 font-medium text-fg", big ? "text-[12.5px]" : "text-[11.5px]")}>Returns</p>
        <p className={cn("font-serif leading-[1.6] text-fg-soft", big ? "text-[13px]" : "text-[11.5px]")}>
          Unused items can be returned in their original packaging.{" "}
          <mark ref={markRef} data-on={hl} className={cn("cl-hl", hl && "text-fg")}>
            Refunds are accepted within 30 days of purchase with a receipt.
          </mark>
        </p>
        <p className={cn("mt-2.5 mb-1 font-medium text-fg", big ? "text-[12.5px]" : "text-[11.5px]")}>Exchanges</p>
        <p className={cn("font-serif leading-[1.6] text-fg-soft", big ? "text-[13px]" : "text-[11.5px]")}>Items can be exchanged for another size or colour.</p>
      </div>
    </>
  )
}

/**
 * The refund question and its answer in Telegram. The answer ends with its
 * citation as plain text, the way Claw writes it today.
 */
function KbChat({ phase, citeRef }: { phase: number; citeRef?: React.Ref<HTMLSpanElement> }) {
  const answered = phase >= 2
  const glow = phase === 3
  return (
    <div className="relative flex min-h-0 flex-1 flex-col justify-end gap-1.5 px-2.5 pt-2.5 pb-1.5">
      <span className="mb-auto self-center rounded-full bg-[var(--tg-pill)] px-2.5 py-0.5 text-[13px] leading-[1.4] font-medium text-[var(--tg-pill-fg)]">Today</span>
      <TgBubble asDiv line={{ side: "out", body: "Can I get a refund after 3 weeks?", time: "21:40" }} />
      <div
        className={cn(
          "ml-2 inline-grid max-w-[min(85%,340px)] gap-1 self-start transition-[opacity,transform] duration-300",
          EASE,
          answered ? "opacity-100" : "translate-y-2 scale-[0.985] opacity-0"
        )}
      >
        <div className="relative rounded-[15px] rounded-bl-[4px] bg-[var(--tg-in)] px-[9px] pt-[5px] pb-[6px] text-[14.5px] leading-[1.35] text-[var(--tg-text)] shadow-[0_1px_2px_var(--tg-shadow)] sm:text-[15px]">
          <svg viewBox="0 0 9 17" aria-hidden="true" className="absolute bottom-0 -left-[8px] h-[17px] w-[9px]">
            <path style={{ fill: "var(--tg-in)" }} d="M9 0v17H1.6c-1 0-1.5-1.1-.8-1.8C4.2 11.9 8.3 7.3 9 0z" />
          </svg>
          Yes. Refunds are accepted within 30 days with a receipt, so 3 weeks is fine.{" "}
          {/* The citation exactly as the knowledge base asks models to write it (src/kb/retrieve/format.rs). */}
          <span
            ref={citeRef}
            className={cn(
              "rounded-[3px] whitespace-nowrap transition-[background-color,box-shadow] duration-300",
              EASE,
              glow ? "bg-[color-mix(in_srgb,var(--color-accent)_42%,transparent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_25%,transparent)]" : "bg-[color-mix(in_srgb,var(--color-accent)_16%,transparent)]"
            )}
          >
            [Refund Policy — Returns]
          </span>
          <span aria-hidden="true" className="inline-block w-[44px]" />
          <span className="absolute right-[9px] bottom-[4px] text-[12px] leading-none text-[var(--tg-meta-in)]">21:40</span>
        </div>
      </div>
    </div>
  )
}

/**
 * Option B, chosen by the owner: one Telegram chat. The answer cites its
 * source in text; the citation glows, and the document page opens beside the
 * chat (on phones, as a bottom sheet over it) with the cited sentence
 * highlighted. A line joins the citation to that sentence on desktop.
 * 0 rest · 1 typing · 2 answer · 3 citation glows · 4 page opens · 5 highlight
 */
function KnowledgeDemo() {
  const reduce = useReducedMotion()
  const { ref, visible } = useSeen<HTMLDivElement>(0.35)
  const phase = useLoop([500, 950, 1100, 600, 700], visible, reduce)
  const open = phase >= 4
  const hl = phase >= 5

  const stageRef = useRef<HTMLDivElement>(null)
  const citeRef = useRef<HTMLSpanElement>(null)
  const markRef = useRef<HTMLElement>(null)
  const docRef = useRef<HTMLDivElement>(null)
  const [link, setLink] = useState<{ d: string; a: [number, number]; b: [number, number] } | null>(null)

  // The line from the citation to the highlighted sentence, measured once both are in place.
  useLayoutEffect(() => {
    if (!hl) return
    const measure = () => {
      const s = stageRef.current, c = citeRef.current, m = markRef.current?.getClientRects()[0], doc = docRef.current
      const bubble = c?.parentElement
      if (!s || !c || !bubble || !m || !doc || !s.offsetParent) return
      const S = s.getBoundingClientRect(), C = c.getBoundingClientRect(), B = bubble.getBoundingClientRect(), D = doc.getBoundingClientRect()
      // From the bubble's edge, level with the citation, so the line does not cross the time.
      const a: [number, number] = [B.right - S.left + 4, C.top - S.top + C.height / 2]
      const b: [number, number] = [D.left - S.left - 5, m.top - S.top + m.height / 2]
      const dx = (b[0] - a[0]) / 2
      setLink({ d: `M${a[0]} ${a[1]} C${a[0] + dx} ${a[1]} ${b[0] - dx} ${b[1]} ${b[0]} ${b[1]}`, a, b })
    }
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [hl])

  const typing = phase === 1 ? "typing…" : null
  const avatar = <TgAvatar text="C" from="#72d5fd" to="#2a9ef1" size={38} />

  return (
    <div
      ref={ref}
      role="img"
      aria-label="A Telegram chat. Asked about a refund after 3 weeks, the agent answers yes, within 30 days with a receipt, and cites Refund Policy, Returns. That page of refund-policy.pdf opens with the sentence highlighted."
    >
      {/* Desktop and tablet: the page slides out beside the chat. */}
      <div ref={stageRef} className="relative mx-auto h-[340px] w-full max-w-[504px] max-sm:hidden">
        <TelegramWindow
          desktop
          theme="day"
          title="Claw"
          subtitle="bot"
          typing={typing}
          avatar={avatar}
          className={cn(
            "absolute top-0 left-0 z-[2] h-full w-[58%] rounded-[10px] shadow-[0_1px_2px_color-mix(in_srgb,var(--color-fg)_5%,transparent)] transition-transform duration-[650ms]",
            EASE,
            open ? "translate-x-0" : "translate-x-[36.2%]"
          )}
        >
          <KbChat phase={phase} citeRef={citeRef} />
        </TelegramWindow>
        <div
          ref={docRef}
          className={cn(
            "absolute top-[34px] right-0 z-[1] w-[39%] overflow-hidden rounded-[8px] bg-white shadow-[0_1px_2px_color-mix(in_srgb,var(--color-fg)_6%,transparent),0_10px_28px_-14px_color-mix(in_srgb,var(--color-fg)_22%,transparent)] transition-[transform,opacity] duration-[650ms]",
            EASE,
            open ? "opacity-100" : "-translate-x-[105%] scale-[0.96] opacity-0"
          )}
        >
          <div className="h-[262px]">
            <DocPage hl={hl} markRef={markRef} />
          </div>
        </div>
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] size-full overflow-visible text-accent">
          {link && (
            <>
              <path
                d={link.d}
                pathLength={1}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeDasharray={1}
                className={cn("transition-[stroke-dashoffset,opacity] duration-500", hl ? "opacity-100" : "opacity-0")}
                style={{ strokeDashoffset: hl ? 0 : 1 }}
              />
              <circle cx={link.a[0]} cy={link.a[1]} r={3} fill="currentColor" className={cn("transition-opacity duration-300", hl ? "opacity-100" : "opacity-0")} />
              <circle cx={link.b[0]} cy={link.b[1]} r={3} fill="currentColor" className={cn("transition-opacity duration-300", hl ? "opacity-100 delay-[450ms]" : "opacity-0")} />
            </>
          )}
        </svg>
      </div>

      {/* Phone: the page opens as a bottom sheet over the chat. */}
      <div className="relative h-[420px] overflow-hidden rounded-[10px] sm:hidden">
        <TelegramWindow theme="day" title="Claw" subtitle="bot" typing={typing} avatar={avatar} className="h-full">
          <KbChat phase={phase} />
        </TelegramWindow>
        <div className={cn("absolute inset-0 z-[3] bg-black/25 transition-opacity duration-[400ms]", EASE, open ? "opacity-100" : "opacity-0")} />
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 z-[4] h-[62%] overflow-hidden rounded-t-[12px] bg-white shadow-[0_-4px_20px_rgb(0_0_0/0.12)] transition-transform duration-[550ms]",
            EASE,
            open ? "translate-y-0" : "translate-y-[102%]"
          )}
        >
          <div className="mx-auto mt-[7px] h-1 w-9 rounded-full bg-[#d9d9de]" />
          <div className="[&>div:first-child]:bg-white">
            <DocPage hl={hl} big />
          </div>
        </div>
      </div>
    </div>
  )
}

export function ModelsSection() {
  return (
    <section id="models" aria-labelledby="models-title" className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead id="models-title" title="Your models. Your documents." lead="Bring a key from any provider, or run models locally. Give the agent your files and it answers from them." />

        {/* One idea per card: providers across the top, then fallback and the
            knowledge base side by side (the section above already uses a big
            card with two stacked ones, so this one does not repeat it). */}
        <div className="mt-12 grid gap-3 lg:grid-cols-2">
          <article className="grid min-w-0 gap-6 rounded-[24px] bg-card p-5 sm:p-8 lg:col-span-2 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-12">
            <div className="flex min-w-0 flex-col">
              <h3 className="text-[1.375rem] font-medium tracking-[-0.025em] text-fg sm:text-[1.625rem]">{PROVIDER_COUNT} providers, one switch</h3>
              <p className="mt-2 max-w-[28rem] text-[14px] leading-relaxed text-fg/60">
                Change <code className="font-mono text-[13px] text-fg/85">provider:model</code> and keep everything else.
              </p>
              <p className="mt-3 text-[12.5px] leading-snug text-fg/60">Plus OpenAI, Bedrock, Groq, xAI and any OpenAI-compatible URL.</p>
              <a href={`${LINKS.providersDocs}`} className="mt-4 inline-flex min-h-10 items-center self-start text-[13px] text-link underline decoration-accent/30 underline-offset-4 transition-colors hover:text-fg">
                See all {PROVIDER_COUNT} providers →
              </a>
            </div>
            <ProviderWall />
          </article>

          <article className="flex min-w-0 flex-col rounded-[24px] bg-card p-5 sm:p-8">
            <h3 className="text-[1.375rem] font-medium tracking-[-0.025em] text-fg sm:text-[1.625rem]">If a provider fails, the next one answers</h3>
            <p className="mt-2 max-w-[28rem] text-[14px] leading-relaxed text-fg/60">
              Set the order in <code className="font-mono text-[13px] text-fg/85">reliability.fallback_providers</code>.
            </p>
            <div className="mt-6 flex flex-1 flex-col justify-center">
              <FallbackDemo />
            </div>
            <a href={`${LINKS.providersDocs}#multi-provider-routing`} className="mt-5 inline-flex min-h-10 items-center self-start text-[13px] text-link underline decoration-accent/30 underline-offset-4 transition-colors hover:text-fg">
              How fallback works →
            </a>
          </article>

          <article className="flex min-w-0 flex-col rounded-[24px] bg-card p-5 sm:p-8">
            <h3 className="text-[1.375rem] font-medium tracking-[-0.025em] text-fg sm:text-[1.625rem]">Answers from your files, with the source</h3>
            <p className="mt-2 max-w-[28rem] text-[14px] leading-relaxed text-fg/60">
              <span className="sm:hidden">Your files stay on your machine.</span>
              <span className="max-sm:hidden">Files go into a knowledge base on your machine. The agent answers from them and says where.</span>
            </p>
            <div className="mt-6 flex flex-1 flex-col justify-center">
              <KnowledgeDemo />
            </div>
            <a href={LINKS.kbDocs} className="mt-5 inline-flex min-h-10 items-center self-start text-[13px] text-link underline decoration-accent/30 underline-offset-4 transition-colors hover:text-fg">
              How the knowledge base works →
            </a>
          </article>
        </div>
      </div>
    </section>
  )
}
