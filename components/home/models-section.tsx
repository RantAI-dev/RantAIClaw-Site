"use client"

import { useEffect, useState } from "react"
import { Check, Database, FileCode2, FileImage, FileText, FileType2, Quote, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { LINKS, PROVIDER_COUNT } from "@/lib/site"
import { useReducedMotion, useSeen } from "@/lib/hooks"
import {
  si_anthropic,
  si_cloudflare,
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
import { BrandGlyph, Cmd, SectionHead, Tip } from "@/components/home/shared"
import { Doodles, TG, TgBubble, tgVars } from "@/components/home/chat-skins"

/**
 * S5 — models and knowledge, two cards side by side.
 * Providers: docs/reference/providers.md (32 catalog rows, `custom:`
 * endpoints) and `reliability.fallback_providers` (each fallback is tried in
 * order and answers with its own key). Knowledge: docs/reference/kb.md and
 * src/kb/: ingest → chunks → a local sqlite-vec index → retrieval → the
 * answer cites `[Document Title — Section]` (src/kb/retrieve/format.rs).
 */

const MARKS = [
  { name: "Anthropic", path: si_anthropic, hex: "#d4a27f" },
  { name: "Google Gemini", path: si_googlegemini, hex: "#8E75B2" },
  { name: "Ollama", path: si_ollama, hex: "#ffffff" },
  { name: "OpenRouter", path: si_openrouter, hex: "#94A3B8" },
  { name: "Mistral AI", path: si_mistralai, hex: "#FA520F" },
  { name: "DeepSeek", path: si_deepseek, hex: "#5786FE" },
  { name: "Qwen", path: si_qwen, hex: "#7c6cf6" },
  { name: "Moonshot AI", path: si_moonshotai, hex: "#ffffff" },
  { name: "MiniMax", path: si_minimax, hex: "#E73562" },
  { name: "Perplexity", path: si_perplexity, hex: "#1FB8CD" },
  { name: "NVIDIA", path: si_nvidia, hex: "#76B900" },
  { name: "Cloudflare", path: si_cloudflare, hex: "#F38020" },
]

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
  // Telegram's Night theme, like the rest of the night sections.
  return (
    <div className="relative isolate overflow-hidden rounded-2xl" style={tgVars("dark")}>
      <Doodles stroke={TG.doodle("dark")} />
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
  { name: "OpenRouter", path: si_openrouter, hex: "#94A3B8" },
  { name: "Ollama · local", path: si_ollama, hex: "#ffffff" },
]

/**
 * One message travels: the question leaves the chat, Anthropic answers 429
 * and the path breaks, the message reroutes to OpenRouter, which answers,
 * and the reply lands back in the chat. Ollama waits as the next in line.
 */
function FallbackDemo() {
  const reduce = useReducedMotion()
  const { ref, visible } = useSeen<HTMLDivElement>(0.4)
  // 1 asking Anthropic · 2 Anthropic failed · 3 asking OpenRouter · 4 OpenRouter answered · 5 reply in chat
  const phase = useLoop([600, 1000, 900, 1000, 700], visible, reduce)
  const dotRow = phase <= 2 ? 0 : 1
  const dotOn = phase === 1 || phase === 3

  return (
    <div ref={ref} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-4">
      {/* The chat the user sees. */}
      <div className="flex flex-col justify-center">
        <ChatStage
          shown={phase >= 5 ? 2 : 1}
          items={[
            <TgBubble key="q" asDiv line={{ side: "out", body: "Summarize today's tickets", time: "21:02" }} />,
            <TgBubble key="a" asDiv line={{ side: "in", body: "12 new, 3 urgent. The urgent ones are all about login.", time: "21:02" }} />,
          ]}
        />
      </div>

      {/* The fallback order, top to bottom. */}
      <div className="relative rounded-2xl bg-night/60 p-3">
        <p className="mb-2 px-1 text-[12px] text-cream/60">Fallback order</p>
        <ol className="relative space-y-2">
          {/* The route through the providers, and the travelling message. */}
          <span aria-hidden="true" className="absolute top-6 bottom-6 left-[21px] w-px bg-cream/12" />
          <span
            aria-hidden="true"
            className={cn("absolute left-[17px] z-10 size-[9px] rounded-full bg-ember shadow-[0_0_0_4px_rgb(255_138_76/0.2)] transition-[top,opacity] duration-700 ease-in-out", dotOn ? "opacity-100" : "opacity-0")}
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
                  answered ? "bg-ember-deep/20 shadow-[inset_0_0_0_1px_rgb(255_138_76/0.45)]" : failed ? "bg-[#ff7b7b]/[0.07]" : asking ? "bg-cream/[0.08]" : "bg-cream/[0.03]"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("relative z-20 grid size-7 shrink-0 place-items-center rounded-lg bg-panel-3 transition-opacity duration-300", failed && "opacity-60")}
                  style={{ color: p.hex }}
                >
                  <BrandGlyph path={p.path} className="size-4" />
                </span>
                {/* The name never truncates; the status sits under it. */}
                <span className="min-w-0 flex-1">
                <span className={cn("block text-[13.5px] leading-tight font-medium whitespace-nowrap", failed ? "text-cream/60 line-through decoration-[#ff7b7b]/60" : "text-cream")}>{p.name}</span>
                <span className={cn("mt-0.5 flex items-center gap-1 text-[11.5px] leading-tight whitespace-nowrap", failed ? "text-[#ff9c8a]" : answered ? "text-ember" : "text-cream/55")}>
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
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Knowledge base                                                      */
/* ------------------------------------------------------------------ */

const FILES = [
  { name: "refund-policy.pdf", icon: FileType2 },
  { name: "faq.md", icon: FileText },
  { name: "api_client.py", icon: FileCode2 },
  { name: "store-hours.png", icon: FileImage },
]

/**
 * Files go in and are indexed into chunks; a question arrives in a chat;
 * the matching file lights up and its passage is pulled out; the answer
 * repeats it and cites the document and section.
 */
function KnowledgeDemo() {
  const reduce = useReducedMotion()
  const { ref, visible } = useSeen<HTMLDivElement>(0.35)
  // 1–4 files indexed · 5 question · 6 match · 7 passage · 8 answer
  const phase = useLoop([400, 250, 250, 250, 700, 800, 800, 900], visible, reduce)
  const indexed = Math.min(phase, 4)
  const chunks = [0, 12, 21, 27, 31][indexed]

  return (
    <div ref={ref} className="flex flex-col gap-2.5">
      {/* 0. The real command that puts a file in. */}
      <p className="flex items-center gap-2 rounded-xl bg-night/70 px-3 py-2 font-mono text-[12px] leading-[1.6]">
        <span aria-hidden="true" className="text-ember select-none">$</span>
        <span className="min-w-0">
          <Cmd text="rantaiclaw kb ingest ./docs" />
        </span>
      </p>
      {/* 1. Files go in. */}
      <div className="rounded-2xl bg-night/60 p-3">
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="flex items-center gap-1.5 text-[12px] text-cream/60">
            <Database aria-hidden="true" className="size-3.5 shrink-0" />
            Knowledge base
          </p>
          <p className="text-[12px] text-cream/60 tabular-nums">
            {indexed} files · {chunks} chunks
          </p>
        </div>
        <ul className="mt-2 flex flex-wrap gap-1.5 sm:grid sm:grid-cols-2">
          {FILES.map((f, i) => {
            const Icon = f.icon
            const on = i < indexed
            const hit = i === 0 && phase >= 6
            return (
              <li
                key={f.name}
                className={cn(
                  "flex min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] transition-[background-color,color,box-shadow] duration-300",
                  hit ? "bg-ember-deep/25 text-cream shadow-[inset_0_0_0_1px_rgb(255_138_76/0.55)]" : on ? "bg-cream/[0.06] text-cream/85" : "bg-cream/[0.02] text-cream/50"
                )}
              >
                <Icon aria-hidden="true" className={cn("size-3.5 shrink-0", on ? "text-ember" : "")} />
                <span className="sm:truncate">{f.name}</span>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Retrieval: the step that links the files to the answer. */}
      <p className={cn("flex items-center gap-2 px-2 text-[12px] transition-colors duration-300", phase >= 6 ? "text-ember" : "text-cream/55")}>
        <span aria-hidden="true" className="h-4 w-px bg-current" />
        {phase >= 6 ? "Best match: Refund Policy — Returns" : phase === 5 ? "Searching 31 chunks on this machine…" : "Indexed on this machine"}
      </p>
      {/* 2–4. The question, the passage it matched, the cited answer. */}
      <ChatStage
        shown={phase >= 8 ? 3 : phase >= 7 ? 2 : phase >= 5 ? 1 : 0}
        items={[
          <TgBubble key="q" asDiv line={{ side: "out", body: "Can I get a refund after 3 weeks?", time: "21:40" }} />,
          <div key="p" className="mx-auto w-[92%] rounded-xl bg-[#1e2c3a] px-3 py-2 text-[12.5px] leading-snug text-[#e4ecf2] shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
            <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#8a9aa9]">
              <Quote aria-hidden="true" className="size-3 shrink-0" />
              refund-policy.pdf · Returns
            </p>
            <p className="mt-1">
              …unused items can be returned. <mark className="rounded-[3px] bg-[#ffd8a8] px-0.5 text-[#1d120c]">Refunds are accepted within 30 days of purchase with a receipt.</mark>
            </p>
          </div>,
          <TgBubble
            key="a"
            asDiv
            line={{
              side: "in",
              time: "21:40",
              body: (
                <>
                  Yes. Refunds are accepted within 30 days with a receipt, so 3 weeks is fine.{" "}
                  <span className="rounded-[4px] bg-[#6ab2f2]/15 px-1 text-[13px] whitespace-nowrap text-[#8cc8ff]">[Refund Policy — Returns]</span>
                </>
              ),
            }}
          />,
        ]}
      />
    </div>
  )
}

export function ModelsSection() {
  return (
    <section id="models" aria-labelledby="models-title" data-nav-dark className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead id="models-title" title="Your models. Your documents." lead="Bring a key from any provider, or run models locally. Give the agent your files and it answers from them." />

        <div className="mt-12 grid gap-3 lg:grid-cols-2">
          <article className="flex min-w-0 flex-col rounded-[24px] bg-panel p-5 sm:p-8">
            <h3 className="text-[1.375rem] font-medium tracking-[-0.025em] text-cream sm:text-[1.625rem]">{PROVIDER_COUNT} providers, one switch</h3>
            <p className="mt-2 max-w-[28rem] text-[14px] leading-relaxed text-cream/60">
              Change <code className="font-mono text-[13px] text-cream/85">provider:model</code> and keep everything else.
            </p>
            <ul className="mt-6 grid grid-cols-6 gap-2" aria-label="Some of the supported providers">
              {MARKS.map((m) => (
                <li key={m.name} className="flex">
                  <Tip label={m.name} className="w-full">
                    <span className="group grid aspect-square w-full place-items-center rounded-xl bg-cream/[0.04] transition-colors duration-200 hover:bg-cream/[0.08]">
                      <span className="sr-only">{m.name}</span>
                      <span className="text-cream/60 transition-colors duration-200 group-hover:[color:var(--hex)]" style={{ "--hex": m.hex } as React.CSSProperties}>
                        <BrandGlyph path={m.path} className="size-5 sm:size-6" />
                      </span>
                    </span>
                  </Tip>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[12.5px] leading-snug text-cream/60">Plus OpenAI, Bedrock, Groq, xAI and any OpenAI-compatible URL.</p>

            <div className="mt-8 border-t border-cream/10 pt-6">
              <h4 className="text-[15px] font-medium text-cream">If a provider fails, the next one answers</h4>
              <p className="mt-1 text-[13px] text-cream/60">
                Set the order in <code className="font-mono text-[12.5px] text-cream/85">reliability.fallback_providers</code>.
              </p>
              <div className="mt-4">
                <FallbackDemo />
              </div>
            </div>
            <a href={`${LINKS.providersDocs}`} className="mt-5 inline-flex min-h-10 items-center self-start text-[13px] text-ember underline decoration-ember/30 underline-offset-4 transition-colors hover:text-cream">
              See all {PROVIDER_COUNT} providers →
            </a>
          </article>

          <article className="flex min-w-0 flex-col rounded-[24px] bg-panel p-5 sm:p-8">
            <h3 className="text-[1.375rem] font-medium tracking-[-0.025em] text-cream sm:text-[1.625rem]">Answers from your files, with the source</h3>
            <p className="mt-2 max-w-[28rem] text-[14px] leading-relaxed text-cream/60">Files go into a knowledge base on your machine. The agent answers from them and says where.</p>
            <div className="mt-6 flex flex-1 flex-col justify-center">
              <KnowledgeDemo />
            </div>
            <a href={LINKS.kbDocs} className="mt-5 inline-flex min-h-10 items-center self-start text-[13px] text-ember underline decoration-ember/30 underline-offset-4 transition-colors hover:text-cream">
              How the knowledge base works →
            </a>
          </article>
        </div>
      </div>
    </section>
  )
}
