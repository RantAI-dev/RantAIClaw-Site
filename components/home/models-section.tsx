"use client"

import { useEffect, useState } from "react"
import { Check, FileCode2, FileImage, FileText, FileType2, Server } from "lucide-react"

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
import { BrandGlyph, SectionHead } from "@/components/home/shared"

/**
 * S5 — models and knowledge, two cards side by side.
 * Providers: docs/reference/providers.md (32 catalog rows, custom:
 * endpoints, `reliability.fallback_providers`). Knowledge:
 * docs/reference/kb.md (PDF, Markdown, text, code, images through a vision
 * model; Office files only with the non-default kb-office feature, so not
 * claimed; sqlite-vec store).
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

const CHAIN = [
  { id: "anthropic", label: "anthropic", note: "rate limited" },
  { id: "openrouter", label: "openrouter", note: "answered" },
  { id: "ollama", label: "ollama · local", note: "standby" },
]

function FallbackChain() {
  const reduce = useReducedMotion()
  const { ref, visible } = useSeen<HTMLDivElement>(0.4)
  // 0 idle · 1 asking primary · 2 primary failed · 3 fallback answered
  const [phase, setPhase] = useState(3)
  useEffect(() => {
    if (!visible || reduce) return
    let i = 0
    const seq = [1, 2, 3]
    setPhase(0)
    const timers: ReturnType<typeof setTimeout>[] = []
    const loop = () => {
      seq.forEach((p, k) => timers.push(setTimeout(() => setPhase(p), 700 + k * 1100)))
      timers.push(setTimeout(() => {
        setPhase(0)
        i++
        if (i < 50) loop()
      }, 700 + seq.length * 1100 + 2600))
    }
    loop()
    return () => timers.forEach(clearTimeout)
  }, [visible, reduce])

  return (
    <div ref={ref} className="rounded-2xl bg-night/60 p-4">
      <ol className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
        {CHAIN.map((c, i) => {
          const failed = i === 0 && phase >= 2
          const asking = (i === 0 && phase === 1) || (i === 1 && phase === 2)
          const answered = i === 1 && phase === 3
          return (
            <li key={c.id} className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
              <div
                className={cn(
                  "min-w-0 flex-1 rounded-xl px-2.5 py-2 transition-[background-color,box-shadow] duration-300",
                  answered ? "bg-ember-deep/25 shadow-[inset_0_0_0_1px_rgb(255_138_76/0.5)]" : asking ? "bg-cream/[0.09]" : "bg-cream/[0.04]"
                )}
              >
                <p className={cn("truncate text-[12.5px] font-medium transition-colors", failed ? "text-cream/55 line-through decoration-cream/40" : "text-cream")}>{c.label}</p>
                <p className={cn("mt-0.5 flex items-center gap-1 truncate text-[11px] transition-colors", answered ? "text-ember" : failed ? "text-[#ff9c8a]" : "text-cream/55")}>
                  {answered && <Check aria-hidden="true" className="size-3" />}
                  {failed ? c.note : answered ? c.note : asking ? "asking…" : i === 2 ? c.note : "primary"}
                </p>
              </div>
              {i < CHAIN.length - 1 && (
                <span aria-hidden="true" className={cn("ml-4 h-2 w-px shrink-0 transition-colors duration-300 sm:ml-0 sm:h-px sm:w-3", (i === 0 && phase >= 2) ? "bg-ember" : "bg-cream/15")} />
              )}
            </li>
          )
        })}
      </ol>
      <p className="mt-3 text-[11.5px] leading-snug text-cream/55">
        <span className="font-mono text-cream/55">note:</span> the reply came from fallback provider openrouter
      </p>
    </div>
  )
}

const FILES = [
  { name: "refund-policy.pdf", icon: FileType2 },
  { name: "faq.txt", icon: FileText },
  { name: "onboarding.md", icon: FileText },
  { name: "api_client.py", icon: FileCode2 },
  { name: "store-hours.png", icon: FileImage },
]

function KnowledgeDemo() {
  const reduce = useReducedMotion()
  const { ref, visible } = useSeen<HTMLDivElement>(0.4)
  const [lit, setLit] = useState(FILES.length) // how many files are indexed
  const [answer, setAnswer] = useState(true)
  useEffect(() => {
    if (!visible || reduce) return
    setLit(0)
    setAnswer(false)
    const t = FILES.map((_, i) => setTimeout(() => setLit(i + 1), 400 + i * 260))
    t.push(setTimeout(() => setAnswer(true), 400 + FILES.length * 260 + 500))
    return () => t.forEach(clearTimeout)
  }, [visible, reduce])

  return (
    <div ref={ref} className="grid flex-1 items-center gap-4 rounded-2xl bg-night/60 p-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:gap-3 sm:p-5">
      <ul className="flex flex-wrap gap-1.5 sm:block sm:space-y-1.5">
        {FILES.map((f, i) => {
          const Icon = f.icon
          const on = i < lit
          return (
            <li key={f.name} className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5 transition-[background-color,color] duration-300", on ? "bg-cream/[0.06] text-cream/85" : "text-cream/50")}>
              <Icon aria-hidden="true" className={cn("size-3.5 shrink-0 transition-colors duration-300", on ? "text-ember" : "")} />
              <span className="text-[12px] sm:truncate">{f.name}</span>
            </li>
          )
        })}
      </ul>
      <div className="flex flex-col justify-end gap-2">
        <p className="self-end rounded-2xl rounded-br-md bg-[#2b5278] px-3 py-2 text-[12.5px] leading-snug text-cream">Can I get a refund after 3 weeks?</p>
        <div className={cn("rounded-2xl rounded-bl-md bg-panel-3 px-3 py-2 text-[12.5px] leading-snug text-cream/90 transition-[opacity,transform] duration-500", answer ? "opacity-100" : "translate-y-1 opacity-0")}>
          Yes. Refunds are open for 30 days with a receipt.
          <span className="mt-1.5 flex items-center gap-1 text-[11px] text-cream/55">
            <FileType2 aria-hidden="true" className="size-3" /> refund-policy.pdf
          </span>
        </div>
      </div>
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
              Change <span className="font-mono text-[13px] text-cream/80">provider:model</span> and keep everything else. If one fails, the next in line answers.
            </p>
            <ul className="mt-6 grid grid-cols-6 gap-2" aria-label="Some of the supported providers">
              {MARKS.map((m) => (
                <li key={m.name} title={m.name} className="group grid aspect-square place-items-center rounded-xl bg-cream/[0.04] transition-colors duration-200 hover:bg-cream/[0.08]">
                  <span className="sr-only">{m.name}</span>
                  <span className="text-cream/55 transition-colors duration-200 group-hover:[color:var(--hex)]" style={{ "--hex": m.hex } as React.CSSProperties}>
                    <BrandGlyph path={m.path} className="size-5 sm:size-6" />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-center gap-1.5 text-[12px] text-cream/55">
              <Server aria-hidden="true" className="size-3.5" /> Also OpenAI, Bedrock, Groq, xAI, LM Studio, llama.cpp and any OpenAI-compatible URL.
            </p>
            <div className="mt-auto pt-6">
              <FallbackChain />
            </div>
            <a href={LINKS.providers} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-10 items-center self-start text-[13px] text-ember underline decoration-ember/30 underline-offset-4 transition-colors hover:text-cream">
              All providers →
            </a>
          </article>

          <article className="flex min-w-0 flex-col rounded-[24px] bg-panel p-5 sm:p-8">
            <h3 className="text-[1.375rem] font-medium tracking-[-0.025em] text-cream sm:text-[1.625rem]">Answers from your files</h3>
            <p className="mt-2 max-w-[28rem] text-[14px] leading-relaxed text-cream/60">
              PDFs, Markdown, text, code and images go into a knowledge base on your machine. The agent searches it when it answers.
            </p>
            <div className="mt-6 flex flex-1 flex-col">
              <KnowledgeDemo />
            </div>
            <p className="mt-4 text-[12px] text-cream/55">Illustration · stored in a local SQLite index</p>
          </article>
        </div>
      </div>
    </section>
  )
}
