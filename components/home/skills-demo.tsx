"use client"

import "@/app/(landing)/console.css"

import { useEffect, useState } from "react"
import {
  Check,
  ChevronRight,
  Download,
  FileText,
  Loader2,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react"
import { useReducedMotion } from "@/lib/hooks"
import { Rail, Topbar } from "./console-demo"

/*
 * The console's Skills page (RantAI-dev/claw-ui src/components/ops/skills-panel.tsx)
 * with the ClawHub install shown step by step. The per-file SHA-256 check is the
 * real install (RantAIClaw src/skills/clawhub.rs install_one): the manifest must
 * carry a sha256 for every file, each downloaded file is verified against it, and
 * a failure removes the partly written skill. The console itself only shows
 * "Installing…" then "Installed", so the file rows are the CLI behaviour made visible.
 */

const QUERY = "research"
const FILES = ["SKILL.md", "README.md", "LICENSE"]

const INSTALLED = [
  { name: "web-search", desc: "Search the web and read the pages that matter." },
  { name: "scheduler-reminders", desc: "Set reminders and recurring jobs in plain language." },
  { name: "summarizer", desc: "Condense long text or documents into the key points." },
  { name: "meeting-notes", desc: "Turn a meeting transcript into notes and action items." },
]
const NEW_SKILL = {
  name: "research-assistant",
  version: "v1.0.0",
  desc: "Plan a research question, gather sources, and report what was found.",
}

// 0 installed tab · 1 hub loading · 2 typing · 3 result · 4 install pressed · 5 verifying · 6 installed (hub) · 7 installed tab
type St = { step: number; q: number; f: number }
const DONE: St = { step: 6, q: QUERY.length, f: FILES.length }

export function SkillsDemo({ active }: { active: boolean }) {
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
      setSt({ step: 0, q: 0, f: 0 })
      at(1500, () => setSt({ step: 1, q: 0, f: 0 }))
      at(2700, () => {
        setSt({ step: 2, q: 0, f: 0 })
        iv = window.setInterval(() => {
          setSt((s) => {
            const q = Math.min(QUERY.length, s.q + 1)
            if (q >= QUERY.length && iv !== undefined) {
              window.clearInterval(iv)
              iv = undefined
            }
            return { ...s, q }
          })
        }, 110)
      })
      at(4400, () => setSt({ step: 3, q: QUERY.length, f: 0 }))
      at(5400, () => setSt({ step: 4, q: QUERY.length, f: 0 }))
      at(5900, () => setSt({ step: 5, q: QUERY.length, f: 0 }))
      at(6600, () => setSt({ step: 5, q: QUERY.length, f: 1 }))
      at(7300, () => setSt({ step: 5, q: QUERY.length, f: 2 }))
      at(8000, () => setSt({ step: 5, q: QUERY.length, f: 3 }))
      at(8500, () => setSt({ step: 6, q: QUERY.length, f: 3 }))
      at(10500, () => setSt({ step: 7, q: QUERY.length, f: 3 }))
      at(15000, play)
    }
    play()
    return () => {
      dead = true
      if (iv !== undefined) window.clearInterval(iv)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [active, reduced])

  const { step, q, f } = st
  const done = step >= 6
  const count = done ? 5 : 4
  const hubTab = step >= 1 && step <= 6
  const typed = QUERY.slice(0, q)

  return (
    <div
      className="cw"
      role="img"
      aria-label="The Skills page of the RantaiClaw web console. A search on ClawHub finds research-assistant, installing it checks the SHA-256 of each file in the skill, and the skill joins the installed list."
    >
      <div className="app no-right">
        <Rail route="skills" skillsCount={count} bump={step === 6} />

        <main className="main">
          <Topbar title="Skills" />

          <div className="ops">
            <div className="ops-inner">
              <div className="sk-head">
                <div className="sk-band">
                  <div className="sk-band-t">
                    <span className="sk-dot" />
                    <h2>{count} skills active</h2>
                  </div>
                  <p className="sk-meta">{count} installed</p>
                </div>
                <div className="sk-actions">
                  <span className="btn primary">
                    <Plus /> Write a skill
                  </span>
                  <span className="btn outline sq">
                    <RefreshCw />
                  </span>
                </div>
              </div>

              <div className="tabs-list">
                <span className={"tab" + (!hubTab ? " on" : "")}>
                  Installed <span className="n">· {count}</span>
                </span>
                <span className={"tab" + (hubTab ? " on" : "")}>Browse ClawHub</span>
              </div>

              {!hubTab ? (
                <div className="tab-body">
                  <div className="tool-row" style={{ marginTop: 0, marginBottom: 10 }}>
                    <div className="input-sm">
                      <Search />
                      <span className="ph">Filter skills…</span>
                    </div>
                  </div>
                  <div className="card divide">
                    {INSTALLED.map((s) => (
                      <InstalledRow key={s.name} name={s.name} desc={s.desc} badge="bundled" />
                    ))}
                    {step >= 7 && (
                      <InstalledRow
                        key={NEW_SKILL.name}
                        name={NEW_SKILL.name}
                        desc={NEW_SKILL.desc}
                        version={NEW_SKILL.version}
                        badge="clawhub"
                        fresh
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="tab-body">
                  <p className="tab-note">
                    Community skills. Installing stages code the agent reads, so pick publishers you trust.
                  </p>
                  <div className="tool-row">
                    <div className={"input-sm" + (step === 2 ? " focus" : "")}>
                      <Search />
                      {typed ? (
                        <span className="typed">
                          {typed}
                          {step === 2 && q < QUERY.length && <span className="caret" />}
                        </span>
                      ) : (
                        <span className="ph">Search ClawHub…</span>
                      )}
                      {(step === 1 || (step === 2 && q > 0)) && <Loader2 className="spin" />}
                    </div>
                    <span className="btn outline sq">
                      <RefreshCw />
                    </span>
                  </div>

                  <div style={{ marginTop: 10 }}>
                    {step <= 2 ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 8,
                          padding: "26px 0",
                          fontSize: 12,
                          color: "var(--muted-foreground)",
                        }}
                      >
                        <Loader2 style={{ width: 16, height: 16, animation: "cw-spin 0.9s linear infinite" }} />
                        {q > 0 ? "Searching ClawHub…" : "Loading the ClawHub list…"}
                      </div>
                    ) : (
                      <div className="card">
                        <div className="row">
                          <div className="row-top">
                            <span className="row-name">research-assistant</span>
                            <span className="row-ver">{NEW_SKILL.version}</span>
                            <span className="row-end">
                              {done ? (
                                <span className="badge success">installed</span>
                              ) : (
                                <span
                                  className={
                                    "btn outline" + (step === 4 ? " hov press" : "")
                                  }
                                  style={step === 5 ? { opacity: 0.5 } : undefined}
                                >
                                  {step === 5 ? <Loader2 style={{ animation: "cw-spin 0.9s linear infinite" }} /> : <Download />}
                                  Install
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="row-ref">research-assistant</div>
                          <p className="row-sum">{NEW_SKILL.desc}</p>
                        </div>
                      </div>
                    )}

                    {step >= 5 && (
                      <div className="activity verify">
                        <div className="act-head">
                          <ChevronRight className="chev" />
                          <span className="act-label">Installing research-assistant</span>
                          <span className="act-sub">· {FILES.length} files</span>
                          <span className="spark">
                            {done ? (
                              <span className="act-sub good">
                                <Check /> installed
                              </span>
                            ) : (
                              <span className="run-badge">
                                <i /> Running
                              </span>
                            )}
                          </span>
                        </div>
                        <div className="act-list">
                          {FILES.map((file, i) => {
                            const ok = done || f > i
                            const checking = !ok && f === i
                            return (
                              <div className="act-row" key={file}>
                                <div className="act-ico">
                                  <FileText />
                                </div>
                                <div className="act-main">
                                  <div className="act-tool">{file}</div>
                                </div>
                                <span className={"act-status " + (ok ? "ok" : checking ? "run" : "stopped")}>
                                  {ok ? "sha256 ok" : checking ? "checking" : "queued"}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                        <div className="verify-foot">
                          Each file is checked against the SHA-256 in the manifest. One mismatch and the install is removed.
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function InstalledRow({
  name,
  desc,
  version,
  badge,
  fresh,
}: {
  name: string
  desc: string
  version?: string
  badge: "bundled" | "clawhub"
  fresh?: boolean
}) {
  return (
    <div className={"inst-row" + (fresh ? " fresh" : "")}>
      <div className="inst-main">
        <div className="inst-top">
          <span className="row-name">{name}</span>
          {version && <span className="row-ver">{version}</span>}
          {badge === "bundled" ? (
            <span className="badge secondary">bundled</span>
          ) : (
            <span className="badge outline mono">clawhub</span>
          )}
        </div>
        <div className="inst-desc">{desc}</div>
      </div>
      <div className="inst-acts">
        <span className="row-ico power">
          <Power />
        </span>
        <span className="row-ico trash">
          <Trash2 />
        </span>
      </div>
    </div>
  )
}
