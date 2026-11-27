"use client"

import { Bot, Check, Copy } from "lucide-react"

import { useCopy } from "@/lib/hooks"
import { INSTALL, LINKS } from "@/lib/site"
import { Cmd, PillLink } from "@/components/home/shared"

/**
 * The footer's call to action, Claw's own (DESIGN.md §5: designed per
 * product). The page's evening ends here, a little before midnight, with
 * one last message to the agent; its reply is the install command, ready
 * to copy. Straight on the page, no card, like the Lakehouse footer.
 */
export function FooterCta() {
  const { state, copy } = useCopy()
  return (
    <section aria-labelledby="footer-cta-title" className="grid gap-10 px-3 pt-16 min-[400px]:px-6 sm:px-10 md:pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-16 lg:px-16">
      <div data-reveal>
        <h2 id="footer-cta-title" className="max-w-[16ch] text-balance text-[2.125rem] leading-[1.02] font-medium tracking-[-0.045em] text-cream sm:text-[3.5rem] lg:text-[4.25rem]">
          Your agent doesn&rsquo;t clock out.
        </h2>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <PillLink href="#install" icon="none">
            Install RantAI Claw
          </PillLink>
          <PillLink href={LINKS.repo} variant="outline" icon="external" external>
            Star on GitHub
          </PillLink>
        </div>
      </div>

      <div data-reveal style={{ "--i": 1 } as React.CSSProperties} className="w-full max-w-[34rem] lg:justify-self-end">
        <ol aria-label="A late message to the agent" className="space-y-3">
          <li className="flex justify-end">
            <p className="max-w-[80%] rounded-2xl rounded-br-md bg-[#2b5278] px-3.5 py-2 text-[15px] text-cream">
              still up?
              <span className="ml-2 align-[-1px] text-[11px] text-cream/50">23:58</span>
            </p>
          </li>
          <li className="flex gap-2.5">
            <span aria-hidden="true" className="mt-auto grid size-8 shrink-0 place-items-center rounded-full bg-ember-deep text-white max-[359px]:hidden">
              <Bot className="size-4" />
            </span>
            <div className="min-w-0 flex-1 rounded-2xl rounded-bl-md bg-panel-2 p-3.5">
              <p className="text-[15px] text-cream">Always. Set me up and I&rsquo;ll be here in the morning:</p>
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-night/70 py-1.5 pr-1.5 pl-3">
                <code className="min-w-0 flex-1 py-1.5 font-mono text-[11.5px] leading-[1.6] min-[400px]:text-[12.5px] break-normal whitespace-normal text-cream/90 select-all">
                  <Cmd text={INSTALL.unix} />
                </code>
                <button
                  type="button"
                  onClick={() => copy(INSTALL.unix)}
                  aria-label={state === "copied" ? "Install command copied" : "Copy install command"}
                  className="grid size-10 shrink-0 place-items-center rounded-full text-cream/70 transition-[background-color,color,transform] duration-200 hover:bg-cream/[0.08] hover:text-cream active:scale-90"
                >
                  {state === "copied" ? <Check aria-hidden="true" className="size-4 text-[#8fe0bd]" /> : <Copy aria-hidden="true" className="size-4" />}
                </button>
              </div>
              <p className="mt-2 text-right text-[11px] text-cream/55">
                {state === "copied" ? "Copied. Paste it in a terminal." : "Windows: see Install above · 23:58"}
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  )
}
