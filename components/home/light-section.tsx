"use client"

import { useEffect, useState } from "react"

import { FOOTPRINT, LINKS } from "@/lib/site"
import { useReducedMotion, useSeen } from "@/lib/hooks"
import { SectionHead } from "@/components/home/shared"

/**
 * S4 — why it is light. Only measured numbers, with where and when they
 * were measured (docs/pillars/8-install-release.md, v0.30.0-alpha, Sep
 * 2026). The README warns those predate the current release, so the note
 * says so and links to the method. No comparisons: nobody has measured the
 * alternatives (the pillar's "TBD" columns).
 */

const CAP_MIB = 35 // the release gate, 35 MB (pillar 8, "Against the gate")

function CountUp({ to, decimals = 0, run }: { to: number; decimals?: number; run: boolean }) {
  const reduce = useReducedMotion()
  const [v, setV] = useState(to)
  useEffect(() => {
    if (!run || reduce) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 1100)
      const eased = 1 - Math.pow(1 - k, 3)
      setV(to * eased)
      if (k < 1) frame = requestAnimationFrame(tick)
    }
    setV(0)
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [run, reduce, to])
  return <>{v.toFixed(decimals)}</>
}

export function LightSection() {
  const { ref, seen } = useSeen<HTMLDivElement>(0.3)
  const [hover, setHover] = useState<number | null>(null)
  const rss = FOOTPRINT.idleRssMiB

  return (
    <section id="light" aria-labelledby="light-title" data-nav-dark className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead
          id="light-title"
          title="Light enough to leave running."
          lead={
            <>
              No garbage collector, no interpreter, nothing else to install.
              <span className="max-sm:hidden"> One file that sits quietly until a message arrives.</span>
            </>
          }
        />

        <div ref={ref} className="mt-12 grid gap-3 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <dl className="grid grid-cols-3 gap-3 lg:grid-cols-1">
            {[
              { value: <CountUp to={rss.tui} decimals={1} run={seen} />, unit: "MiB", label: "idle memory", detail: `chat ${rss.tui} · gateway ${rss.gateway} · daemon ${rss.daemon} MiB` },
              { value: <>~<CountUp to={FOOTPRINT.coldStartMs} run={seen} /></>, unit: "ms", label: "to start", detail: "loads config and profile" },
              { value: <CountUp to={FOOTPRINT.targets.length} run={seen} />, unit: "builds", label: "per release", detail: "Linux, macOS, Windows · x64 and ARM" },
            ].map((s) => (
              <div key={s.label} className="rounded-[20px] bg-panel p-4 sm:p-6">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <p className="text-[1.75rem] leading-none font-medium tracking-[-0.04em] text-cream tabular-nums sm:text-[2.75rem] lg:text-[3.25rem]">
                    {s.value}
                    <span className="ml-1 text-[0.45em] font-normal tracking-normal text-ember">{s.unit}</span>
                  </p>
                  <p className="mt-2 text-[13px] text-cream/70 sm:text-[15px]">{s.label}</p>
                  <p className="mt-1 text-[12px] leading-snug text-cream/55 max-sm:hidden">{s.detail}</p>
                </dd>
              </div>
            ))}
          </dl>

          <figure className="rounded-[20px] bg-panel p-5 sm:p-8">
            <figcaption className="flex items-baseline justify-between gap-4">
              <span className="text-[15px] font-medium text-cream">Binary size, per platform</span>
              <span className="text-[12px] text-cream/55">MiB</span>
            </figcaption>
            <ul className="mt-6 space-y-3.5" onMouseLeave={() => setHover(null)}>
              {FOOTPRINT.targets.map((t, i) => (
                <li
                  key={t.triple}
                  onMouseEnter={() => setHover(i)}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[9.5rem_1fr_3.5rem]"
                  title={t.triple}
                >
                  <span className={`text-[13px] transition-colors duration-200 sm:text-[14px] ${hover === i ? "text-cream" : "text-cream/65"}`}>{t.target}</span>
                  <span className="h-3 overflow-hidden rounded-full bg-cream/[0.05] max-sm:order-3 max-sm:col-span-2">
                    <span
                      className="cl-grow block h-full rounded-full"
                      style={
                        {
                          "--to": t.mib / CAP_MIB,
                          "--delay": `${i * 70}ms`,
                          background: hover === null || hover === i ? "linear-gradient(90deg, #a8380a, #ff8a4c)" : "rgb(255 138 76 / 0.3)",
                        } as React.CSSProperties
                      }
                    />
                  </span>
                  <span className={`text-right text-[13px] tabular-nums transition-colors duration-200 sm:text-[14px] ${hover === i ? "text-cream" : "text-cream/55"}`}>
                    {t.mib.toFixed(1)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-7 text-[12px] leading-relaxed text-cream/55">
              Shipped {FOOTPRINT.version} binaries, measured {FOOTPRINT.measured}. Yours depends on the channels, providers and MCP servers you turn on.{" "}
              <a
                href={LINKS.footprint}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ember underline decoration-ember/30 underline-offset-4 transition-colors hover:text-cream"
              >
                How it was measured
              </a>
            </p>
          </figure>
        </div>
      </div>
    </section>
  )
}
