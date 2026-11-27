"use client"

import { useEffect, useState } from "react"
import { Check, Copy, Mail, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { useCopy } from "@/lib/hooks"
import { detectClientPlatform } from "@/lib/platform"
import { INSTALL, LINKS } from "@/lib/site"
import { BrandGlyph, Cmd, SectionHead } from "@/components/home/shared"
import { si_apple, si_docker, si_linux, windows_mark } from "@/lib/brand-paths"
import { ArrowUpRight } from "lucide-react"

/**
 * S6 — install, on the page itself: three commands to copy (README
 * "Install", "First run"; docs getting-started/first-agent "Start chatting").
 * Commands wrap instead of scrolling sideways, at every width. On a phone,
 * where there is nothing to paste into, "Email me these steps" opens a
 * ready-made e-mail to send to the computer.
 */

type Os = "unix" | "windows"

function CopyButton({ text, label }: { text: string; label: string }) {
  const { state, copy } = useCopy()
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      data-copy
      aria-label={state === "copied" ? `${label}: copied` : `Copy ${label}`}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium max-sm:ml-auto text-cream/70 transition-[background-color,color,transform] duration-200 ease-out hover:bg-cream/[0.08] hover:text-cream active:scale-95"
    >
      {state === "copied" ? (
        <Check aria-hidden="true" className="size-4 text-[#8fe0bd]" />
      ) : state === "failed" ? (
        <X aria-hidden="true" className="size-4 text-[#ff9c8a]" />
      ) : (
        <Copy aria-hidden="true" className="size-4" />
      )}
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Select it" : "Copy"}</span>
    </button>
  )
}

function Command({ text, prompt, label }: { text: string; prompt: string; label: string }) {
  return (
    <div className="flex items-start gap-2 rounded-2xl bg-night/70 py-2 pr-2 pl-4 max-sm:flex-wrap max-sm:pr-1.5">
      {/* On phones the command takes the full width and Copy sits on its own row. */}
      <code className="min-w-0 flex-1 py-[7px] font-mono text-[12.5px] max-sm:basis-full max-sm:pr-2.5 leading-[1.6] break-normal whitespace-normal text-cream sm:text-[13.5px]">
        <span aria-hidden="true" className="mr-2 text-ember select-none">
          {prompt}
        </span>
        <span className="select-all">
          <Cmd text={text} />
        </span>
      </code>
      <CopyButton text={text} label={label} />
    </div>
  )
}

export function InstallSection() {
  const [os, setOs] = useState<Os>("unix")
  useEffect(() => {
    if (detectClientPlatform() === "windows") setOs("windows")
  }, [])

  const steps = [
    {
      title: "Install",
      body: "Picks the build for your machine, checks its SHA-256, then opens the setup wizard: model provider, channels, persona.",
      cmd: INSTALL[os],
      label: "install command",
    },
    { title: "Talk to it", body: "A full-screen chat in your terminal, the quickest way to try your agent.", cmd: "rantaiclaw chat", label: "chat command" },
    {
      title: "Go live",
      body: "Starts your channels, schedules and the gateway. Each part restarts on its own if it fails.",
      cmd: "rantaiclaw daemon",
      label: "daemon command",
    },
  ]
  const prompt = os === "windows" ? ">" : "$"
  const mailBody = [
    "RantAI Claw: install on your computer",
    "",
    "1. Install (macOS, Linux):",
    INSTALL.unix,
    "   Windows (PowerShell):",
    INSTALL.windows,
    "2. Talk to it: rantaiclaw chat",
    "3. Go live: rantaiclaw daemon",
    "",
    "Install guide: https://claw.rantai.dev/docs/getting-started/install/",
  ].join("\n")
  const mailto = `mailto:?subject=${encodeURIComponent("Install RantAI Claw")}&body=${encodeURIComponent(mailBody)}`

  return (
    <section id="install" aria-labelledby="install-title" data-nav-dark className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
        <div>
          <SectionHead id="install-title" title="Running in three commands." lead="Prebuilt for Linux, macOS and Windows, on x64 and ARM. No compiler, and nothing else to install first." />
          <div role="radiogroup" aria-label="Your computer" className="mt-8 inline-grid grid-cols-[auto_auto] rounded-full bg-panel p-1 sm:grid-cols-2">
            {(
              [
                { id: "unix", label: "macOS · Linux" },
                { id: "windows", label: "Windows" },
              ] as const
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={os === o.id}
                onClick={() => setOs(o.id)}
                className={cn(
                  "inline-flex h-10 items-center justify-center gap-2 rounded-full px-3.5 text-[13px] sm:px-4 font-medium whitespace-nowrap transition-[background-color,color,transform] duration-200 ease-out active:scale-[0.97]",
                  os === o.id ? "bg-cream text-night" : "text-cream/65 hover:text-cream"
                )}
              >
                {/* Marks in fixed 14 px slots: Apple and Tux (Simple Icons), Windows (Microsoft Learn's file). */}
                <span aria-hidden="true" className="flex items-center gap-1">
                  {o.id === "unix" ? (
                    <>
                      <BrandGlyph path={si_apple} className="size-3.5" />
                      <BrandGlyph path={si_linux} className="size-3.5" />
                    </>
                  ) : (
                    <BrandGlyph path={windows_mark} className="size-3.5" />
                  )}
                </span>
                {o.label}
              </button>
            ))}
          </div>
          <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-cream/50">
            Other ways:
            <a href={LINKS.install} className="inline-flex min-h-10 items-center text-cream/75 underline decoration-cream/20 underline-offset-4 transition-colors hover:text-cream">
              Install guide
            </a>
            <a href={`${LINKS.repo}#install`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 text-cream/75 underline decoration-cream/20 underline-offset-4 transition-colors hover:text-cream">
              <BrandGlyph path={si_docker} className="size-3.5 text-[#2496ED]" />
              Docker image on GitHub
              <ArrowUpRight aria-hidden="true" className="-ml-1 size-3.5" />
            </a>
            <a href={LINKS.releases} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-0.5 text-cream/75 underline decoration-cream/20 underline-offset-4 transition-colors hover:text-cream">
              Releases on GitHub
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
          </p>
        </div>

        <div>
          <ol className="space-y-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-[24px] bg-panel p-4 sm:p-6">
                <div className="flex items-baseline gap-3">
                  <span className="text-[13px] font-medium text-ember tabular-nums">0{i + 1}</span>
                  <div className="min-w-0">
                    <h3 className="text-[1.125rem] font-medium tracking-[-0.02em] text-cream sm:text-[1.25rem]">{s.title}</h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-cream/55">{s.body}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Command text={s.cmd} prompt={prompt} label={s.label} />
                </div>
              </li>
            ))}
          </ol>
          <a
            href={mailto}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-cream/15 text-sm font-medium text-cream transition-[background-color,border-color,transform] duration-200 hover:border-cream/30 hover:bg-cream/[0.06] active:scale-[0.98] lg:hidden"
          >
            <Mail aria-hidden="true" className="size-4" />
            On a phone? Email me these steps
          </a>
        </div>
      </div>
    </section>
  )
}
