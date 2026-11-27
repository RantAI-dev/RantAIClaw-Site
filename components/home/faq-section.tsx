import { Plus } from "lucide-react"

import { SectionHead } from "@/components/home/shared"

/**
 * S7 — a short FAQ where people decide. Native <details>, so it opens
 * without JavaScript; the answers are also the page's FAQPage JSON-LD.
 * Sources: README "What alpha means here", "Security", "Channels",
 * "Install"; LICENSE (AGPL-3.0-only); docs/reference/providers.md.
 */
export const FAQ = [
  {
    q: "Is it free?",
    a: "Yes. RantAI Claw is open source under AGPL-3.0. You pay only the model provider you pick, or nothing if you run models locally with Ollama.",
  },
  {
    q: "Where does it run?",
    a: "On your laptop, a server or in Docker. There are prebuilt binaries for Linux, macOS and Windows, on x64 and ARM.",
  },
  {
    q: "Which chat apps work today?",
    a: "Telegram, Discord, Slack, WhatsApp (Cloud and Web) and Lark. Eleven more, such as Signal, Matrix and email, ship marked as in development.",
  },
  {
    q: "Can the agent run commands on its own?",
    a: "Only as far as you allow. Choose Manual, Smart, Strict or Off; risky commands wait for an owner to approve, and its tools refuse folders like ~/.ssh.",
  },
  {
    q: "Where does my data go?",
    a: "Config, memory and documents stay on your machine. Prompts go only to the model providers you choose, and with a local model nothing leaves.",
  },
  {
    q: "Is it ready for production?",
    a: "Not yet. Every release is still an alpha: good for personal use, trials and internal automation, as long as someone reads the release notes before upgrading.",
  },
] as const

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" data-nav-dark className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
        <SectionHead id="faq-title" title="Questions, answered." />
        <div className="divide-y divide-cream/10 border-y border-cream/10">
          {FAQ.map((item) => (
            <details key={item.q} className="cl-faq group">
              <summary className="flex min-h-16 cursor-pointer items-start justify-between gap-6 py-4 leading-[1.5] text-[16px] font-medium text-cream transition-colors duration-200 hover:text-ember sm:text-[17px]">
                {item.q}
                <span aria-hidden="true" className="-my-[3px] grid size-8 shrink-0 place-items-center rounded-full bg-cream/[0.06] transition-colors duration-200 group-hover:bg-cream/[0.1]">
                  <Plus className="cl-faq-icon size-4 transition-transform duration-300 ease-out" />
                </span>
              </summary>
              <p className="max-w-[40rem] pb-5 text-[15px] leading-relaxed text-cream/60">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
