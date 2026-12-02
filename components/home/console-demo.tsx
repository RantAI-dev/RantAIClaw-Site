"use client"

import "@/app/(landing)/console.css"

import { useEffect, useState } from "react"
import {
  Activity,
  ArrowUp,
  Blocks,
  Brain,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronRight,
  Cpu,
  Image as ImageIcon,
  Library,
  MessagesSquare,
  PanelLeftClose,
  PanelRight,
  Paperclip,
  Plus,
  Radio,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  UserCog,
  type LucideIcon,
} from "lucide-react"
import { useReducedMotion } from "@/lib/hooks"
import { withBase } from "@/lib/path"

/*
 * A recreation of the RantaiClaw web console (RantAI-dev/claw-ui, a15b6db).
 * Markup, class names and copy follow src/components/console/*. Nothing here
 * is interactive: the mock's controls are spans, so nothing in it takes
 * focus. The nav items keep their real CSS hover.
 */

type Route = "chat" | "skills"

// src/lib/console.ts NAV (lines 48-61)
const NAV: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "chat", label: "Chat", icon: MessagesSquare },
  { id: "status", label: "Status", icon: Activity },
  { id: "channels", label: "Channels", icon: Radio },
  { id: "mcp", label: "MCP Servers", icon: Server },
  { id: "providers", label: "Providers", icon: Cpu },
  { id: "tools", label: "Tools & Autonomy", icon: ShieldCheck },
  { id: "cron", label: "Schedules", icon: CalendarClock },
  { id: "skills", label: "Skills", icon: Blocks },
  { id: "kb", label: "Knowledge Bases", icon: Library },
  { id: "memory", label: "Memory", icon: Brain },
  { id: "persona", label: "Persona", icon: UserCog },
  { id: "config", label: "Configuration", icon: SlidersHorizontal },
]

// src/lib/console.ts AUTONOMY (lines 191-206); the demo agent runs on Smart.
const AUTONOMY = [
  { id: "manual", label: "Manual", dot: "var(--accent-red)" },
  { id: "smart", label: "Smart", dot: "var(--brand-sky)" },
  { id: "strict", label: "Strict", dot: "var(--accent-purple)" },
  { id: "off", label: "Off", dot: "var(--accent-green)" },
]
const SMART_BLURB = "Prompt only for writes & system changes. Recommended."

export interface DemoSession {
  title: string
  meta: string
  active?: boolean
}

/** console-shell.tsx 855-1121: brand head, nav, sessions (chat only), agent card, autonomy. */
export function Rail({
  route,
  skillsCount,
  bump,
  sessions,
}: {
  route: Route
  skillsCount: number
  bump?: boolean
  sessions?: DemoSession[]
}) {
  return (
    <aside className="rail">
      <div className="rail-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="rail-mark"
          src={withBase("/home/v2/rantaiclaw-mark.png")}
          alt=""
          width={30}
          height={30}
          decoding="async"
        />
        <div className="rail-word">
          <b>
            Rantai<span>Claw</span>
          </b>
          <small>Console</small>
        </div>
      </div>

      <div className="rail-scroll">
        <nav className="nav-group">
          {NAV.map((n) => {
            const Icon = n.icon
            return (
              <div key={n.id}>
                {n.id === "status" && <div className="nav-gap" />}
                <div className={"nav-item" + (route === n.id ? " active" : "")}>
                  <Icon />
                  <span>{n.label}</span>
                  {n.id === "skills" && (
                    <span className={"nav-count" + (bump ? " bump" : "")}>{skillsCount}</span>
                  )}
                </div>
              </div>
            )
          })}
        </nav>

        {sessions && (
          <div className="nav-group">
            <div className="nav-cap eyebrow" style={{ display: "flex", alignItems: "center" }}>
              <span>Recent Sessions</span>
              <span className="sess-x shown">
                <Plus />
              </span>
            </div>
            <div className="sess">
              {sessions.map((s) => (
                <div key={s.title} className={"sess-item" + (s.active ? " active" : "")}>
                  <div className="sess-open">
                    <span className="sess-row">
                      <span className="chan-dot" style={{ background: "var(--muted-foreground)" }} />
                      <span className="sess-title">{s.title}</span>
                    </span>
                    <span className="sess-meta">
                      <span>{s.meta.split(" · ")[0]}</span>
                      <span>·</span>
                      <span>{s.meta.split(" · ")[1]}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="rail-foot">
        <div className="agent-card">
          <div className="agent-ava">
            AT
            <span className="live" />
          </div>
          <div className="agent-meta">
            <b>Atlas</b>
            <div>general productivity and helpful assistant</div>
          </div>
        </div>
        <div className="auto-pick">
          <div className="eyebrow">
            <span>Autonomy</span>
            <span className="kbd">⇧⇥</span>
          </div>
          <div className="seg">
            {AUTONOMY.map((p) => (
              <span
                key={p.id}
                className={p.id === "smart" ? "on" : ""}
                style={p.id === "smart" ? ({ ["--seg-on" as string]: p.dot } as React.CSSProperties) : undefined}
              >
                {p.label}
              </span>
            ))}
          </div>
          <div className="auto-blurb">{SMART_BLURB}</div>
        </div>
      </div>
    </aside>
  )
}

/** console-shell.tsx 1111-1180: sidebar toggle, title, Daemon live pill, new chat, panel toggle, tweaks. */
export function Topbar({ title, ctx }: { title: string; ctx?: boolean }) {
  return (
    <div className="topbar">
      <span className="icon-btn">
        <PanelLeftClose />
      </span>
      <h1>{title}</h1>
      <div className="topbar-spacer" />
      <span className="pill">
        <span className="chan-dot" style={{ background: "var(--accent-green)" }} />
        <span className="pill-label">Daemon live</span>
      </span>
      {ctx && (
        <span className="icon-btn">
          <Plus />
        </span>
      )}
      {ctx && (
        <span className="icon-btn ctx-toggle on">
          <PanelRight />
        </span>
      )}
      <span className="icon-btn">
        <SlidersHorizontal />
      </span>
    </div>
  )
}

const SUGGESTIONS = [
  "What can you help me with?",
  "Summarize my recent activity",
  "List the tools you have access to",
  "Run a quick health check",
]
const PICKED = 1

const REPLY =
  "You have three recent threads: the weekly status draft, a Friday reminder for the team sync, and your research outline. Want me to pick up the draft?"
const FINAL_TOKENS = 1284
const FINAL_COST = 0.0021
const TOOL_ARGS = '{"query":"recent activity"}'
const TOOL_RESULT = "3 memories: weekly status draft · team sync reminder · research outline"

// 0 empty · 1 chip hover · 2 chip press · 3 thinking · 4 tool running · 5 streaming · 6 done
type St = { step: number; chars: number }
const DONE: St = { step: 6, chars: REPLY.length }

const SKILL_CHIPS = ["research-assistant", "web-search", "scheduler-reminders", "summarizer", "meeting-notes"]

function fmt(n: number) {
  return n.toLocaleString("en-US")
}

export function ConsoleDemo({ active }: { active: boolean }) {
  const reduced = useReducedMotion()
  const [st, setSt] = useState<St>(DONE)

  useEffect(() => {
    if (!active || reduced) {
      setSt(DONE)
      return
    }
    let dead = false
    let iv: number | undefined
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => {
      timers.push(
        window.setTimeout(() => {
          if (!dead) fn()
        }, ms)
      )
    }
    const play = () => {
      setSt({ step: 0, chars: 0 })
      at(1500, () => setSt({ step: 1, chars: 0 }))
      at(2200, () => setSt({ step: 2, chars: 0 }))
      at(2450, () => setSt({ step: 3, chars: 0 }))
      at(3500, () => setSt({ step: 4, chars: 0 }))
      at(4700, () => {
        setSt({ step: 5, chars: 0 })
        iv = window.setInterval(() => {
          setSt((s) => {
            const chars = Math.min(REPLY.length, s.chars + 2)
            if (chars >= REPLY.length && iv !== undefined) {
              window.clearInterval(iv)
              iv = undefined
            }
            return { step: chars >= REPLY.length ? 6 : 5, chars }
          })
        }, 28)
      })
      // The whole loop is ~11 s: hold the finished state, then reset in place.
      at(11500, play)
    }
    play()
    return () => {
      dead = true
      if (iv !== undefined) window.clearInterval(iv)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [active, reduced])

  const { step, chars } = st
  const sent = step >= 3
  const ratio = step >= 6 ? 1 : step >= 5 ? chars / REPLY.length : 0
  const tokens = step >= 5 ? Math.round(520 + (FINAL_TOKENS - 520) * ratio) : 0
  const cost = (tokens * FINAL_COST) / FINAL_TOKENS
  const toolDone = step >= 5
  const streaming = step >= 3 && step < 6

  const sessions: DemoSession[] = [
    { title: "Draft the weekly status update", meta: "4 msgs · 1h ago" },
    { title: "Meeting notes for the design sync", meta: "6 msgs · 3h ago" },
  ]
  if (sent) {
    sessions.unshift({
      title: SUGGESTIONS[PICKED],
      meta: `${step >= 6 ? 2 : 1} msgs · just now`,
      active: true,
    })
    sessions.length = 2
  }

  return (
    <div
      className="cw"
      role="img"
      aria-label="The RantaiClaw web console. A suggestion is clicked, the agent Atlas recalls memories with a tool call and answers, and the session counters for turns, tokens, cost and tool calls go up."
    >
      <div className="app">
        <Rail route="chat" skillsCount={5} sessions={sessions} />

        <main className="main">
          <Topbar title={sent ? SUGGESTIONS[PICKED] : "New conversation"} ctx />

          <div className="scroll-area">
            {!sent ? (
              <div className="chat-empty">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="ce-mark"
                  src={withBase("/home/v2/rantaiclaw-mark.png")}
                  alt=""
                  width={44}
                  height={44}
                  decoding="async"
                />
                <div>
                  <h2>How can I help?</h2>
                  <p>Start a conversation with your RantaiClaw agent.</p>
                </div>
                <div className="ce-grid">
                  {SUGGESTIONS.map((s, i) => (
                    <span
                      key={s}
                      className={
                        "ce-chip" + (i === PICKED && step >= 1 ? " hov" : "") + (i === PICKED && step === 2 ? " press" : "")
                      }
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="transcript">
                <div className="turn fade-up">
                  <div className="msg-user">
                    <div className="bubble">{SUGGESTIONS[PICKED]}</div>
                  </div>
                </div>

                {step === 3 && (
                  <div className="turn fade-up">
                    <div className="msg-bot">
                      <div className="bot-ava">AT</div>
                      <div className="bot-body" style={{ paddingTop: 4 }}>
                        <div
                          className="think-body"
                          style={{ display: "flex", alignItems: "center", gap: 9 }}
                        >
                          <span className="dots">
                            <i />
                            <i />
                            <i />
                          </span>
                          Atlas is working…
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step >= 4 && (
                  <div className="turn fade-up">
                    <div className="msg-bot">
                      <div className="bot-ava">AT</div>
                      <div className="bot-body">
                        <div className="bot-name">
                          <b>Atlas</b>
                          <span className="tag">MiniMax-M3</span>
                        </div>

                        <div className="activity">
                          <div className="act-head">
                            <ChevronRight className="chev" />
                            <span className="act-label">Activity</span>
                            <span className="act-sub">· 1 tool</span>
                            <span className="spark">
                              {toolDone ? (
                                <span className="act-sub good">
                                  <Check /> done
                                </span>
                              ) : (
                                <span className="run-badge">
                                  <i /> Running
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="act-list">
                            <div className="act-row">
                              <div className="act-ico">
                                <Brain />
                              </div>
                              <div className="act-main">
                                <div className="act-tool">
                                  memory_recall
                                  <span className="arrow">→</span>
                                  <span className="tgt">{TOOL_ARGS}</span>
                                </div>
                                {toolDone && <div className="act-res">{TOOL_RESULT}</div>}
                              </div>
                              <span className={"act-status " + (toolDone ? "ok" : "run")}>
                                {toolDone ? "ok" : "run"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {step >= 5 && (
                          <div className="prose">
                            <p>
                              {REPLY.slice(0, chars)}
                              {streaming && <span className="cursor" />}
                            </p>
                          </div>
                        )}

                        {step >= 6 && (
                          <div className="msg-meta" style={{ marginTop: 8 }}>
                            {fmt(FINAL_TOKENS)} tokens · ${FINAL_COST.toFixed(4)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="composer-wrap">
            <div className="composer-inner">
              <div className="composer">
                <div className="composer-text">Message Atlas…</div>
                <div className="composer-bar">
                  <span className="cchip">
                    <Paperclip />
                  </span>
                  <span className="cchip hide-phone">
                    <ImageIcon />
                  </span>
                  <span className="cchip hide-phone">
                    <Library />
                  </span>
                  <span className="bar-sep hide-phone" />
                  <span className="cchip readonly hide-phone">minimax</span>
                  <span className="cchip input">
                    <span className="val">MiniMax-M3</span>
                    <ChevronDown />
                  </span>
                  {streaming ? (
                    <span className="send-btn stop">
                      Stop <Square />
                    </span>
                  ) : (
                    <span className="send-btn off">
                      Send <ArrowUp />
                    </span>
                  )}
                </div>
              </div>
              <div className="composer-hint">
                <span>
                  <span className="kbd">⇧⇥</span> cycle autonomy
                </span>
                <span>
                  <span className="kbd">⏎</span> send
                </span>
                <span className="ml-auto">minimax · MiniMax-M3</span>
              </div>
            </div>
          </div>
        </main>

        <aside className="right">
          <div className="right-head">
            <PanelRight style={{ width: 15, height: 15, color: "var(--muted-foreground)" }} />
            <div className="eyebrow">Session Context</div>
          </div>
          <div className="right-scroll">
            <div>
              <div className="rsec-title">
                <span className="cdot" style={{ background: "var(--brand-sky)" }} />
                <b>Runtime</b>
              </div>
              <div className="kv">
                <div className="kv-row">
                  <span className="k">model</span>
                  <span className="v">MiniMax-M3</span>
                </div>
                <div className="kv-row">
                  <span className="k">provider</span>
                  <span className="v">minimax</span>
                </div>
                <div className="kv-row">
                  <span className="k">temperature</span>
                  <span className="v">0.7</span>
                </div>
                <div className="kv-row">
                  <span className="k">autonomy</span>
                  <span className="v" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <i style={{ width: 7, height: 7, borderRadius: 999, background: "var(--brand-sky)" }} />
                    Smart
                  </span>
                </div>
                <div className="kv-row">
                  <span className="k">version</span>
                  <span className="v">v0.37.0-alpha</span>
                </div>
                <div className="kv-row">
                  <span className="k">paired</span>
                  <span className="v" style={{ color: "var(--accent-green)" }}>
                    yes
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="rsec-title">
                <span className="cdot" style={{ background: "var(--accent-green)" }} />
                <b>Channels configured</b>
                <span className="more">0</span>
              </div>
              <div className="auto-blurb tight">No channels configured.</div>
            </div>

            <div>
              <div className="rsec-title">
                <span className="cdot" style={{ background: "var(--accent-orange)" }} />
                <b>This session</b>
              </div>
              <div className="stat-mini-grid">
                <div className="stat-mini">
                  <b>{sent ? 1 : 0}</b>
                  <span>turns</span>
                </div>
                <div className="stat-mini">
                  <b className="sky">{fmt(tokens)}</b>
                  <span>tokens</span>
                </div>
                <div className="stat-mini">
                  <b>${cost.toFixed(4)}</b>
                  <span>cost</span>
                </div>
                <div className="stat-mini">
                  <b>{step >= 4 ? 1 : 0}</b>
                  <span>tool calls</span>
                </div>
              </div>
            </div>

            <div>
              <div className="rsec-title">
                <span className="cdot" style={{ background: "var(--accent-purple)" }} />
                <b>Active skills</b>
                <span className="more">{SKILL_CHIPS.length}</span>
              </div>
              <div className="chips">
                {SKILL_CHIPS.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
