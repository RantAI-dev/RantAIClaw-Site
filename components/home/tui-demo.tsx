"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { useReducedMotion } from "@/lib/hooks"

/**
 * `rantaiclaw chat`, replayed in HTML from the TUI's own source
 * (RantAI-dev/RantAIClaw v0.37.0-alpha, src/tui/):
 * - the splash: `render_splash_lines` in app.rs, with the figlet banners
 *   from src/onboard/assets/banner_full.txt / banner_small.txt, the mascot
 *   from src/tui/assets/mascot_ascii.txt and `mascot_color`, the
 *   "Available Channels / Available Skills" pane, and "· session …";
 * - turns: `render_message_lines` in render.rs ("You: " / "Assistant: ",
 *   `└─ tool(args) ✓ preview` rows, "• " bullets);
 * - the streaming row ("⠹ thinking…    Ctrl+C to cancel"), the composer
 *   (`render_input_pane`, `composer_body`: "$ you", "▎ ", the hints dropped
 *   by rank to fit), the status line (`render_status_pane`, segments dropped
 *   by rank) and the working indicator (widgets/working_indicator.rs);
 * - the approval pane (`render_approval_pane`): amber rounded box, preview,
 *   chips y / F2 / n / Esc with the medium-risk labels.
 * Colours are the RGB values in that code. Like the real TUI it adapts to
 * its width in columns: ≥ 80 the full banner, ≥ 69 mascot beside the info,
 * narrower the small banner and the mascot stacked, which is what a phone
 * shows. Nothing reflows that the product would not reflow itself.
 */

const C = {
  sky: "#5eb8ff",
  blue: "#3b8cff",
  navy: "#28468c",
  muted: "#7d8593", // the TUI's #6b7280, lifted to pass AA on this background
  gold: "#eab308",
  bracket: "#3c6ec8",
  mint: "#7ee2b3",
  amber: "#f1c40f",
  pmuted: "#969696",
  preview: "#dcdcdc",
  snippet: "#b4c8dc",
  fg: "#e6e6e6",
}

const BANNER_FULL = [
  "██████╗  █████╗ ███╗   ██╗████████╗ █████╗ ██╗ ██████╗██╗      █████╗ ██╗    ██╗",
  "██╔══██╗██╔══██╗████╗  ██║╚══██╔══╝██╔══██╗██║██╔════╝██║     ██╔══██╗██║    ██║",
  "██████╔╝███████║██╔██╗ ██║   ██║   ███████║██║██║     ██║     ███████║██║ █╗ ██║",
  "██╔══██╗██╔══██║██║╚██╗██║   ██║   ██╔══██║██║██║     ██║     ██╔══██║██║███╗██║",
  "██║  ██║██║  ██║██║ ╚████║   ██║   ██║  ██║██║╚██████╗███████╗██║  ██║╚███╔███╔╝",
  "╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝   ╚═╝   ╚═╝  ╚═╝╚═╝ ╚═════╝╚══════╝╚═╝  ╚═╝ ╚══╝╚══╝",
]
const BANNER_SMALL = [
  " ___          _        _    _",
  "| _ \\__ _ _ _| |_ __ _(_)__| |__ ___ __ __",
  "|   / _` | ' \\  _/ _` | / _| / _` \\ V  V /",
  "|_|_\\__,_|_||_\\__\\__,_|_\\__|_\\__,_|\\_/\\_/",
]
const FIGLET_PALETTE = [C.sky, C.sky, C.blue, C.blue, C.navy, "#6b7280"]
const MASCOT = [
  "     ;++++++++++;          ;++++++++++;",
  "     ;++++++++++;          ;++++++++++;",
  "     ;+++;                        ;+++;",
  "     ;+++;        @$$$@    @$$$@  ;+++;",
  "     ;+++;       @$$$@    @$$$@   ;+++;",
  "     ;+++;      @$$$@    @$$$@    ;+++;",
  "     ;+++;     @$$$@    @$$$@     ;+++;",
  "     ;+++;    @$$$@    @$$$@      ;+++;",
  "     ;+++;   @$$$@    @$$$@       ;+++;",
  "     ;+++;  @$$$@    @$$$@        ;+++;",
  "     ;+++;                        ;+++;",
  "     ;++++++++++;          ;++++++++++;",
  "     ;++++++++++;          ;++++++++++;",
]
const MASCOT_WIDTH = 39
const SPINNER = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]

type Seg = { t: string; c?: string; b?: boolean; bg?: string; deco?: boolean; figlet?: boolean }
type Row = Seg[]

const s = (t: string, c?: string, b?: boolean): Seg => ({ t, c, b })
/** Display columns: emoji take two cells, as unicode-width counts them in the TUI. */
const cells = (t: string) => [...t].reduce((n, ch) => n + ((ch.codePointAt(0) ?? 0) >= 0x1f000 ? 2 : 1), 0)
const width = (row: Row) => row.reduce((n, x) => n + cells(x.t), 0)

/** Word-wrap a styled row to `w` columns (app.rs `wrap_styled_line`). */
function wrapRow(row: Row, w: number): Row[] {
  const out: Row[] = []
  let cur: Row = []
  let curW = 0
  let pending: Seg | null = null
  for (const seg of row) {
    for (const tok of seg.t.split(/( +)/).filter(Boolean)) {
      const tw = [...tok].length
      if (tok.startsWith(" ")) {
        if (curW > 0) pending = { ...seg, t: tok }
        continue
      }
      const sw = pending ? [...pending.t].length : 0
      if (curW > 0 && curW + sw + tw > w) {
        out.push(cur)
        cur = []
        curW = 0
        pending = null
      } else if (pending) {
        cur.push(pending)
        curW += sw
        pending = null
      }
      cur.push({ ...seg, t: tok })
      curW += tw
    }
  }
  out.push(cur)
  return out
}

function wrapCsv(items: string[], w: number): string[] {
  const lines: string[] = []
  let cur = ""
  for (const it of items) {
    const next = cur ? `${cur}, ${it}` : it
    if (cur && next.length + 1 > w) {
      lines.push(`${cur},`)
      cur = it
    } else cur = next
  }
  if (cur) lines.push(cur)
  return lines
}

/**
 * The ANSI-Shadow banner drawn as a grid of shapes, one 6 x 10 cell per
 * character, so it is exact in every browser whatever fonts it has: a filled
 * rect per run of full blocks and thin double strokes for the box characters.
 * Characters that are not blocks or box lines (the small banner) are text.
 */
const CELL_W = 6
const CELL_H = 10
function figletShapes(line: string): string | null {
  if (!/[█╗╔╝╚═║]/.test(line)) return null
  const t = 0.9
  const c = CELL_W / 2
  const m = CELL_H / 2
  const o = 1.1
  const h = t / 2
  const r: string[] = []
  const rect = (x: number, y: number, w: number, hh: number) => r.push(`M${x} ${y}h${w}v${hh}h${-w}z`)
  const H = (x0: number, y: number, x1: number) => rect(x0, y - h, x1 - x0, t)
  const V = (x: number, y0: number, y1: number) => rect(x - h, y0, t, y1 - y0)
  const chars = [...line]
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const x = i * CELL_W
    if (ch === "█") {
      let j = i
      while (chars[j + 1] === "█") j++
      rect(x, 0, (j - i + 1) * CELL_W, CELL_H)
      i = j
    } else if (ch === "═") (H(x, m - o, x + CELL_W), H(x, m + o, x + CELL_W))
    else if (ch === "║") (V(x + c - o, 0, CELL_H), V(x + c + o, 0, CELL_H))
    else if (ch === "╗") (H(x, m - o, x + c + o + h), V(x + c + o, m - o - h, CELL_H), H(x, m + o, x + c - o + h), V(x + c - o, m + o - h, CELL_H))
    else if (ch === "╔") (H(x + c - o - h, m - o, x + CELL_W), V(x + c - o, m - o - h, CELL_H), H(x + c + o - h, m + o, x + CELL_W), V(x + c + o, m + o - h, CELL_H))
    else if (ch === "╝") (H(x, m + o, x + c + o + h), V(x + c + o, 0, m + o + h), H(x, m - o, x + c - o + h), V(x + c - o, 0, m - o + h))
    else if (ch === "╚") (H(x + c - o - h, m + o, x + CELL_W), V(x + c - o, 0, m + o + h), H(x + c + o - h, m - o, x + CELL_W), V(x + c + o, 0, m - o + h))
  }
  return r.join("")
}

function mascotRow(line: string): Row {
  const row: Row = []
  for (const ch of line) {
    const c = ch === "@" || ch === "$" ? C.sky : ch === ";" || ch === "+" ? C.bracket : undefined
    const last = row[row.length - 1]
    if (last && last.c === c) last.t += ch
    else row.push({ t: ch, c, b: !!c, deco: true })
  }
  return row
}

/** `render_splash_lines` for a terminal `cols` wide. */
function splash(cols: number): Row[] {
  const sideBySide = cols >= MASCOT_WIDTH + 2 + 28
  const showMascot = cols >= MASCOT_WIDTH
  const rightW = sideBySide ? Math.min(50, Math.max(28, cols - MASCOT_WIDTH - 2)) : Math.min(50, Math.max(20, cols))
  const inner = Math.max(16, rightW - 2)
  const right: Row[] = [
    [s("Rantaiclaw", C.sky, true), s("  v0.37.0-alpha", C.muted)],
    [],
    [s("Available Channels", C.gold, true)],
    ...wrapCsv(["telegram", "discord"], inner).map((l) => [s("  "), s(l, C.sky)]),
    [],
    [s("Available Skills", C.gold, true)],
    ...wrapCsv(["research-assistant", "web-search", "scheduler-reminders", "summarizer", "meeting-notes"], inner).map((l) => [s("  "), s(l, C.sky)]),
    [],
    ...wrapRow([s("Type a message or /help for commands.", C.muted)], rightW),
  ]
  const banner = cols >= 80 ? BANNER_FULL : cols >= 42 ? BANNER_SMALL : []
  const out: Row[] = [[]]
  if (banner.length) banner.forEach((l, i) => out.push([{ t: l, c: FIGLET_PALETTE[Math.min(i, 5)], deco: true, figlet: true }]))
  else out.push([s("RANTAICLAW", C.sky, true)])
  out.push([])
  const left = MASCOT.map(mascotRow)
  if (sideBySide) {
    for (let i = 0; i < Math.max(left.length, right.length); i++) {
      const l = left[i] ?? [s(" ".repeat(MASCOT_WIDTH))]
      const pad = MASCOT_WIDTH - width(l)
      out.push([...l, s(" ".repeat(Math.max(0, pad)) + "  "), ...(right[i] ?? [])])
    }
  } else {
    if (showMascot) out.push(...left, [])
    out.push(...right)
  }
  out.push([], [s("  · session a9e77a25 ", C.muted)], [])
  return out
}

/** `render_message_lines`: the label, the content, the tool rows. */
function message(role: "user" | "assistant" | "system", text: string[], tools: Row[], cols: number): Row[] {
  const label = role === "user" ? "You: " : role === "assistant" ? "Assistant: " : "System: "
  const color = role === "user" ? C.sky : role === "assistant" ? C.blue : C.gold
  const rows: Row[] = []
  text.forEach((line, i) => {
    const body: Row = line.startsWith("- ") ? [s("• ", C.muted), s(line.slice(2))] : [s(line)]
    rows.push(...wrapRow(i === 0 ? [s(label, color, true), ...body] : body, cols))
  })
  for (const t of tools) rows.push(...wrapRow(t, cols))
  return rows
}

const tool = (name: string, args: string, ok: string): Row => [s("  └─ "), s(name, C.sky, true), s(`(${args})`, C.muted), s(" "), s("✓ ", C.mint), s(ok, C.muted)]

const ASK_1 = "summarize notes/q3-review.md in three bullets"
const ASK_2 = 'commit my notes as "Q3 summary"'
const CMD = 'git commit -am "Q3 summary"'

// Steps: 0 idle · 1 typing ask 1 · 2 thinking · 3 running file_read · 4 streaming · 5 answer 1 ·
// 6 typing ask 2 · 7 thinking · 8 approval pane · 9 running shell · 10 done
const LAST = 10

export function TuiDemo({ active }: { active: boolean }) {
  const reduce = useReducedMotion()
  const boxRef = useRef<HTMLDivElement>(null)
  const [cols, setCols] = useState(100)
  const [step, setStep] = useState(LAST)
  const [typed, setTyped] = useState(0)
  const [tick, setTick] = useState(0)

  // Columns from the panel's width, as a terminal would report them.
  useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = () => {
      const cs = getComputedStyle(el)
      const fs = parseFloat(cs.fontSize)
      const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      setCols(Math.max(30, Math.floor((inner - 1) / (fs * 0.6))))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!active || reduce) return
    setStep(0)
    setTyped(0)
  }, [active, reduce])

  // The spinner turns while something runs.
  const running = [2, 3, 4, 7, 9].includes(step)
  useEffect(() => {
    if (!running || reduce) return
    const id = setInterval(() => setTick((t) => t + 1), 80)
    return () => clearInterval(id)
  }, [running, reduce])

  useEffect(() => {
    if (!active || reduce) return
    if (step >= LAST) {
      const t = setTimeout(() => {
        setStep(0)
        setTyped(0)
      }, 6500)
      return () => clearTimeout(t)
    }
    if (step === 1 || step === 6) {
      const text = step === 1 ? ASK_1 : ASK_2
      if (typed < text.length) {
        const t = setTimeout(() => setTyped((n) => n + 1), 30 + Math.random() * 45)
        return () => clearTimeout(t)
      }
      const t = setTimeout(() => {
        setTyped(0)
        setStep((x) => x + 1)
      }, 400)
      return () => clearTimeout(t)
    }
    const wait = [1200, 0, 900, 900, 1300, 1600, 0, 900, 2600, 900][step] ?? 900
    const t = setTimeout(() => setStep((x) => x + 1), wait)
    return () => clearTimeout(t)
  }, [active, reduce, step, typed])

  const w = cols
  const spin = SPINNER[tick % SPINNER.length]

  // Scrollback: what has been committed above the inline viewport.
  const rows: Row[] = [...splash(w)]
  if (step >= 2) rows.push(...message("user", [ASK_1], [], w), [])
  if (step >= 5)
    rows.push(
      ...message(
        "assistant",
        ["Three points from the review:", "- Revenue beat plan by a small margin; churn is flat.", "- Hiring is behind: two of five roles are filled.", "- Biggest risk: the billing migration slips into Q4."],
        [tool("file_read", '{"path":"notes/q3-review.md"}', "# Q3 review…")],
        w
      ),
      []
    )
  if (step >= 7) rows.push(...message("user", [ASK_2], [], w), [])
  if (step >= 8) rows.push(...wrapRow([s("System: ", C.gold, true), s("🔒 awaiting decision on `git`")], w), [s(`    ${CMD}`)], [])
  if (step >= 10) rows.push(...message("assistant", ["Committed as 4f2a1c9."], [tool("shell", `{"command":"git commit -am \\"Q3 summary\\""}`, "[main 4f2a1c9] Q3 summary")], w), [])

  // The inline viewport: the streaming row, the composer or approval pane, the status line.
  const viewport: Row[] = []
  const label = step === 4 ? "streaming…" : "thinking…"
  if (running && step !== 9) {
    viewport.push(step === 4 ? [s(`  ${spin} `, C.sky, true), s(label, C.muted), s("    "), s("Hiring is behind: two of five roles are", C.snippet)] : [s(`  ${spin} `, C.sky, true), s(label, C.muted), s("    Ctrl+C to cancel", C.muted)])
  } else viewport.push([])

  const inner = w - 2
  const hline = (left: string, title: Row, right: string, color: string): Row => {
    const fill = Math.max(0, w - 2 - width(title))
    return [s(left, color), ...title, s("─".repeat(fill) + right, color)]
  }
  const boxRow = (body: Row, color: string): Row => {
    const fitted: Row = []
    let used = 0
    for (const seg of body) {
      const room = inner - used
      if (room <= 0) break
      const chars = [...seg.t]
      const t = chars.length > room ? chars.slice(0, room - 1).join("") + "…" : seg.t
      fitted.push({ ...seg, t })
      used += [...t].length
    }
    return [s("│", color), ...fitted, s(" ".repeat(Math.max(0, inner - used))), s("│", color)]
  }

  if (step === 8) {
    const chip = (k: string, l: string): Row => [{ t: ` ${k} `, c: "#141414", b: true, bg: C.amber }, s(` ${l}   `, C.pmuted)]
    viewport.push(
      hline("╭", [s(" "), s("🔒 Approval needed", C.amber, true), s(" · ", C.pmuted), s("git", "#ffffff", true), s(" · from tui ", C.pmuted)], "╮", C.amber),
      boxRow([s(" "), s(CMD, C.preview)], C.amber),
      boxRow([...chip("y", "yes (session, medium risk)"), ...chip("F2", "same, not saved"), ...chip("n", "no"), ...chip("Esc", "deny")], C.amber),
      [s("╰" + "─".repeat(inner) + "╯", C.amber)]
    )
  } else {
    const draft = step === 1 ? ASK_1.slice(0, typed) : step === 6 ? ASK_2.slice(0, typed) : ""
    let body: Row
    if (draft) body = [s("▎ ", C.sky, true), s(draft), { t: " ", bg: C.fg }]
    else {
      // composer_body: drop hints, least useful first, until they fit.
      const hints: [number, string][] = [[1, "Enter sends"], [2, "/help for commands"], [3, "Ctrl+J newline"], [0, "Ctrl+C exit"]]
      const budget = inner - ("Type a message…".length + 6)
      const wOf = (hs: [number, string][]) => hs.reduce((n, [, h]) => n + h.length, 0) + 3 * Math.max(0, hs.length - 1)
      let kept = hints
      while (kept.length > 1 && wOf(kept) > budget) {
        const max = Math.max(...kept.map(([r]) => r))
        kept = kept.filter(([r]) => r !== max)
      }
      const joined = kept.map(([, h]) => h).join(" · ")
      body = [s("▎ ", C.sky, true), s(joined.length <= budget ? `Type a message…  (${joined})` : "Type a message…", C.muted)]
    }
    viewport.push(hline("╭", [s(" "), s("$ you", C.sky, true), s(" ")], "╮", C.sky), boxRow(body, C.sky), [s("╰" + "─".repeat(inner) + "╯", C.sky)])
  }

  // Status line: the working indicator while a turn runs, else the meter (segments dropped by rank).
  if (running || step === 8) {
    const what: Row = step === 3 ? [s("running ", C.sky), s("file_read", C.sky, true), s("… ", C.sky)] : step === 9 || step === 8 ? [s("running ", C.sky), s("shell", C.sky, true), s("… ", C.sky)] : [s("thinking… ", C.sky, true)]
    viewport.push([s(" "), s(spin, C.sky), s(" "), ...what, s("⏱ ", C.muted), s(step === 8 ? "3s" : "1s", C.muted), s("  ·  ", C.muted), s("esc to interrupt", C.muted)])
  } else {
    const msgs = step >= 10 ? 4 : step >= 5 ? 2 : 0
    const required: Row = [s(" $ ", C.sky), s("minimax:MiniMax-M3", C.sky, true)]
    const optional: [number, Row][] = [
      [2, [s("  │  ", C.muted), s(msgs ? (msgs > 2 ? "3.1k" : "1.4k") : "—", C.mint)]],
      [1, [s("  │  ", C.muted), s(`${msgs} msgs`, C.muted)]],
      [3, [s("  │  ", C.muted), s(msgs ? "1m" : "4s", C.muted)]],
      [0, [s("  │  ", C.muted), s("Manual", C.sky, true)]],
    ]
    let kept = optional
    while (width([...required, ...kept.flatMap(([, r]) => r)]) > w && kept.length) {
      const max = Math.max(...kept.map(([r]) => r))
      kept = kept.filter(([r]) => r !== max)
    }
    viewport.push([...required, ...kept.flatMap(([, r]) => r)])
  }

  return (
    <div className="flex h-full flex-col bg-[#1c1c1c]" role="img" aria-label="The rantaiclaw chat terminal UI: the RANTAICLAW banner and logo, a question answered with a file_read tool call, then a git commit that waits in the approval pane until it is approved.">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-white/[0.06] bg-[#2a2a2a] px-3.5">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
        <span className="flex-1 text-center font-sans text-[12px] text-white/60">you@laptop: ~</span>
        <span className="w-12" />
      </div>
      <div
        ref={boxRef}
        className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-2.5 pt-2 pb-1.5 font-mono text-[11px] leading-[1.28] whitespace-pre text-[#e6e6e6] select-none sm:text-[12px] lg:text-[13px]"
      >
        {[...rows, ...viewport].map((row, i) => (
          <div key={i} className={row[0]?.figlet ? "h-[1em] shrink-0 leading-none" : "min-h-[1.28em]"}>
            {row.map((seg, j) => (
              seg.figlet ? (
                <Figlet key={j} line={seg.t} color={seg.c} />
              ) : seg.deco ? (
                // Banner and logo art: drawn from a data attribute, as decoration, not text.
                <span key={j} data-t={seg.t} className="cl-deco" style={{ color: seg.c, fontWeight: seg.b ? 700 : undefined }} />
              ) : (
                <span key={j} style={{ color: seg.c, fontWeight: seg.b ? 700 : undefined, background: seg.bg }}>
                  {seg.t}
                </span>
              )
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** One banner row: shapes for the block letters, plain light text for the small ASCII banner. */
function Figlet({ line, color }: { line: string; color?: string }) {
  const d = figletShapes(line)
  if (!d)
    return (
      <span data-t={line} className="cl-deco leading-none tracking-normal [font-variant-ligatures:none]" style={{ color }} />
    )
  const n = [...line].length
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${n * CELL_W} ${CELL_H}`}
      preserveAspectRatio="none"
      className="block"
      style={{ width: `${n * 0.6}em`, height: "1em", fill: color }}
    >
      <path d={d} />
    </svg>
  )
}
