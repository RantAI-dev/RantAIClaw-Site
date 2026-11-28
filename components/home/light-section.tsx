"use client"

import { useEffect, useState } from "react"
import { ArrowRight } from "lucide-react"

import { COMPARE, LINKS } from "@/lib/site"
import { withBase } from "@/lib/path"
import { useReducedMotion, useSeen } from "@/lib/hooks"
import { cn } from "@/lib/utils"
import { ClawMark, SectionHead, Tip } from "@/components/home/shared"

/**
 * S4 — Claw next to OpenClaw and Hermes Agent. Only the numbers measured on
 * 28 Nov 2026 (lib/site.ts COMPARE; method and raw runs in
 * content/benchmarks.mdx). One headline ratio per metric, rounded down, with
 * the three bars under it on a linear scale, so the gap shows without reading.
 * Bars start at full width before JavaScript and under reduced motion; they
 * grow in once the grid is on screen (`data-seen`, `.cl-bar` in landing.css).
 */

type Key = "claw" | "openclaw" | "hermes"
const ORDER: Key[] = ["claw", "openclaw", "hermes"]
const NAME: Record<Key, string> = { claw: "Claw", openclaw: "OpenClaw", hermes: "Hermes Agent" }
const VER = COMPARE.versions

/** Hermes Agent's own mark (MIT, see public/home/compare/SOURCES.md), drawn in the text colour. */
const HERMES_MARK = withBase("/home/compare/hermes-agent.svg")

const fmt = (x: number, d = 0) => x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })
const KIB = 1024
const MIB = 1024 * 1024
const GIB = 1024 * 1024 * 1024

type Row = { w: number; n: string; u: string; tip: string }
type Metric = { id: string; label: string; ratio: number; text: string; sub: string; rows: Record<Key, Row> }

const idle = COMPARE.idleKiB
const disk = COMPARE.installBytes
const ready = COMPARE.readyMs
const maxOf = (o: Record<Key, number>) => Math.max(...ORDER.map((k) => o[k]))
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "es"}`

const METRICS: Metric[] = [
  {
    id: "memory",
    label: "Idle memory",
    ratio: Math.floor(idle.openclaw / idle.claw),
    text: "less idle memory than OpenClaw",
    sub: `and ${Math.floor(idle.hermes / idle.claw)}× less than Hermes Agent`,
    rows: Object.fromEntries(
      ORDER.map((k) => [
        k,
        {
          w: idle[k] / maxOf(idle),
          n: fmt(idle[k] / KIB, k === "claw" ? 1 : 0),
          u: "MiB",
          tip: `${VER[k]} · ${fmt(idle[k] / KIB, 1)} MiB, ${plural(COMPARE.processes[k], "process")}`,
        },
      ])
    ) as Record<Key, Row>,
  },
  {
    id: "install",
    label: "Install size",
    ratio: Math.floor(disk.openclaw / disk.claw),
    text: "smaller install than OpenClaw",
    sub: `${Math.floor(disk.hermes / disk.claw)}× smaller than Hermes Agent`,
    rows: {
      claw: { w: disk.claw / maxOf(disk), n: fmt(disk.claw / MIB, 1), u: "MiB", tip: `${VER.claw} · ${fmt(disk.claw / MIB, 1)} MiB, one binary` },
      openclaw: { w: disk.openclaw / maxOf(disk), n: fmt(disk.openclaw / MIB), u: "MiB", tip: `${VER.openclaw} · ${fmt(disk.openclaw / MIB, 1)} MiB + Node.js` },
      hermes: {
        w: disk.hermes / maxOf(disk),
        n: fmt(disk.hermes / MIB),
        u: "MiB",
        tip: `${VER.hermes} · ${fmt(COMPARE.hermesDefaultBytes / MIB)} MiB with optional tools`,
      },
    },
  },
  {
    id: "ready",
    label: "Time to ready",
    ratio: Math.floor(ready.openclaw / ready.claw),
    text: "faster to ready than OpenClaw",
    sub: `${Math.floor(ready.hermes / ready.claw)}× faster than Hermes Agent`,
    rows: {
      claw: { w: ready.claw / maxOf(ready), n: fmt(ready.claw), u: "ms", tip: `${VER.claw} · ${ready.claw} ms to port open` },
      openclaw: {
        w: ready.openclaw / maxOf(ready),
        n: fmt(ready.openclaw / 1000, 1),
        u: "s",
        tip: `${VER.openclaw} · fully ready at ${fmt(COMPARE.openclawFullyReadyMs / 1000, 1)} s`,
      },
      hermes: { w: ready.hermes / maxOf(ready), n: fmt(ready.hermes / 1000, 1), u: "s", tip: `${VER.hermes} · ${fmt(ready.hermes / 1000, 2)} s, ready log line` },
    },
  },
]

/** A fixed 16 px slot, so every name starts on the same line. OpenClaw has no licensed mark: a neutral dot. */
function Mark({ k }: { k: Key }) {
  return (
    <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center justify-center">
      {k === "claw" ? (
        <ClawMark className="w-[15px] text-fg" />
      ) : k === "hermes" ? (
        <span
          className="size-4 bg-current"
          style={{
            maskImage: `url(${HERMES_MARK})`,
            WebkitMaskImage: `url(${HERMES_MARK})`,
            maskSize: "contain",
            WebkitMaskSize: "contain",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskPosition: "center",
            WebkitMaskPosition: "center",
          }}
        />
      ) : (
        <span className="size-[7px] rounded-full bg-current opacity-50" />
      )}
    </span>
  )
}

function CountUp({ to, run }: { to: number; run: boolean }) {
  const reduce = useReducedMotion()
  const [v, setV] = useState(to)
  useEffect(() => {
    if (reduce) {
      setV(to)
      return
    }
    if (!run) {
      setV(0)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 1200)
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))))
      if (k < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [run, reduce, to])
  return <>{fmt(v)}</>
}

function BarRow({ k, row, i }: { k: Key; row: Row; i: number }) {
  const claw = k === "claw"
  return (
    <Tip label={row.tip} className="flex w-full">
      <div
        tabIndex={0}
        aria-label={`${NAME[k]}: ${row.n} ${row.u}. ${row.tip}`}
        className="group/row grid w-full grid-cols-[7.25rem_minmax(0,1fr)_4.25rem] items-center gap-3 rounded-md transition-opacity duration-200 ease-out group-hover/bars:opacity-50 group-has-[:focus-visible]/bars:opacity-50 hover:opacity-100! focus-visible:opacity-100! motion-reduce:transition-none"
      >
        <span
          className={cn(
            "flex min-w-0 items-center gap-2 text-[13px] transition-colors duration-200",
            claw ? "font-medium text-fg" : "text-fg/70 group-hover/row:text-fg group-focus-visible/row:text-fg"
          )}
        >
          <Mark k={k} />
          <span className="truncate">{NAME[k]}</span>
        </span>
        <span className="relative h-2 overflow-hidden rounded-full bg-fg/[0.05]">
          <span
            className={cn(
              "cl-bar absolute inset-y-0 left-0 rounded-full",
              claw ? "bg-link group-hover/row:bg-[#0f5a92]" : "bg-fg/20 group-hover/row:bg-fg/30 group-focus-visible/row:bg-fg/30"
            )}
            style={{ "--to": row.w, "--delay": `${i * 90}ms` } as React.CSSProperties}
          />
        </span>
        <span className="text-right text-[13px] whitespace-nowrap">
          <span className={cn("font-medium tabular-nums", claw && "text-link")}>{row.n}</span>
          <span className="ml-[0.22em] text-fg/60">{row.u}</span>
        </span>
      </div>
    </Tip>
  )
}

function RatioCard({ m, big, run }: { m: Metric; big?: boolean; run: boolean }) {
  return (
    <figure className={cn("m-0 flex min-w-0 flex-col justify-between gap-6 rounded-[20px] bg-card p-5 sm:gap-8 sm:p-8", big && "lg:row-span-2")}>
      <figcaption className={cn(!big && "sm:flex sm:items-end sm:gap-5")}>
        <p
          className={cn(
            "leading-[0.9] font-medium tracking-[-0.05em] whitespace-nowrap text-fg tabular-nums",
            big ? "text-[88px] sm:text-[120px] lg:text-[152px]" : "text-[60px] sm:text-[80px]"
          )}
        >
          <span aria-hidden="true">
            <CountUp to={m.ratio} run={run} />
          </span>
          <span className="sr-only">{m.ratio}</span>
          <span className="ml-[0.04em] text-[0.62em] font-normal tracking-[-0.02em] text-link">×</span>
        </p>
        <div className={cn(!big && "sm:pb-1")}>
          <p className={cn("mt-3 text-[16px] leading-snug tracking-[-0.01em] text-fg", big ? "sm:mt-4 sm:text-[21px]" : "sm:mt-0 sm:text-[17px]")}>
            {m.text}
          </p>
          <p className={cn("mt-1 text-[13.5px] text-fg/60", big ? "sm:text-[15px]" : "sm:text-[14px]")}>{m.sub}</p>
        </div>
      </figcaption>
      <div className="group/bars grid gap-2.5" aria-label={m.label} role="group">
        {ORDER.map((k, i) => (
          <BarRow key={k} k={k} row={m.rows[k]} i={i} />
        ))}
      </div>
    </figure>
  )
}

export function LightSection() {
  const { ref, seen } = useSeen<HTMLDivElement>(0.25)
  const [memory, install, start] = METRICS

  return (
    <section id="light" aria-labelledby="light-title" className="relative px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead
          id="light-title"
          title="A fraction of the weight."
          lead={
            <>
              Same machine, same day<span className="max-sm:hidden">, same harness</span>. Claw idles in {fmt(idle.claw / KIB, 1)} MiB and
              is ready in {ready.claw} ms.
            </>
          }
        />

        <div ref={ref} className="mt-12 grid gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <RatioCard m={memory} big run={seen} />
          <RatioCard m={install} run={seen} />
          <RatioCard m={start} run={seen} />

          <div className="flex flex-col gap-3 rounded-[20px] bg-card p-5 sm:px-8 lg:col-span-2 lg:flex-row lg:items-center lg:gap-10 lg:py-5">
            <p className="text-[13px] text-fg/60">Needs first</p>
            <ul className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-10">
              {ORDER.map((k) => (
                <li key={k} className="flex items-center justify-between gap-2.5 text-[13.5px] sm:text-[14px] lg:justify-start">
                  <span className={cn("flex items-center gap-2", k === "claw" ? "font-medium text-fg" : "text-fg/70")}>
                    <Mark k={k} />
                    {NAME[k]}
                  </span>
                  <span className={cn("font-medium", k === "claw" ? "text-link" : "text-fg")}>{COMPARE.needs[k]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-5 max-w-[58rem] text-[12px] leading-relaxed text-pretty text-fg/60">
          Claw {VER.claw}, OpenClaw {VER.openclaw}, Hermes Agent {VER.hermes}. Measured {COMPARE.measured} on one Linux VM, median
          of 5 runs, each as an idle gateway with no channels. Not under load, and the three have different features. Install
          size excludes download caches, and for Hermes Agent its optional browser, ffmpeg and computer-use tools (
          {fmt(COMPARE.hermesDefaultBytes / GIB, 2)} GiB with them). Ready means the port accepts connections: OpenClaw is fully
          ready at {fmt(COMPARE.openclawFullyReadyMs / 1000, 1)} s; Hermes Agent opens no port, so its ready log line is used.{" "}
          <a
            href={withBase(LINKS.benchmarks)}
            className="group/more whitespace-nowrap text-link underline decoration-accent/30 underline-offset-4 transition-colors hover:text-fg"
          >
            How we measured
            <ArrowRight
              aria-hidden="true"
              className="ml-0.5 inline size-3.5 align-[-2px] transition-transform duration-200 group-hover/more:translate-x-0.5 motion-reduce:transition-none"
            />
          </a>
        </p>
      </div>
    </section>
  )
}
