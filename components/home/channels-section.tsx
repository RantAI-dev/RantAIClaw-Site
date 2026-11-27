import { Hash, MessageCircle } from "lucide-react"

import { si_discord, si_telegram, si_whatsapp } from "@/lib/brand-paths"
import { DEV_CHANNELS, LINKS } from "@/lib/site"
import { BrandGlyph, IllustrationNote, SectionHead } from "@/components/home/shared"
import { GroupChat } from "@/components/home/group-chat"

/**
 * S2 — channels and the approval gate, the first section of the night.
 * The demo on the left; on the right the six supported channels with their
 * marks, how replies are rendered in each, and the eleven still in
 * development (README "Channels", docs/reference/channels.md §0).
 */

const SUPPORTED = [
  { name: "Telegram", render: "HTML", brand: "#26A5E4", path: si_telegram },
  { name: "Discord", render: "Markdown", brand: "#5865F2", path: si_discord },
  { name: "Slack", render: "mrkdwn", brand: "#4A154B", path: null, glyph: "hash" },
  { name: "WhatsApp Cloud", render: "WhatsApp markup", brand: "#25D366", path: si_whatsapp },
  { name: "WhatsApp Web", render: "WhatsApp markup", brand: "#25D366", path: si_whatsapp },
  { name: "Lark / Feishu", render: "plain text", brand: "#3370FF", path: null, glyph: "chat" },
] as const

export function ChannelsSection() {
  return (
    <section id="channels" aria-labelledby="channels-title" data-nav-dark className="relative px-5 pt-6 pb-20 sm:px-8 lg:pt-4 lg:pb-28">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-20">
        <div className="lg:order-2">
          <SectionHead
            id="channels-title"
            title="Made for group chats."
            lead={
"Anyone in a group can type. Only owners can approve what the agent runs."
            }
          />
          <div className="mt-10 max-lg:hidden">
            <ChannelRoster />
          </div>
        </div>
        <div className="lg:order-1">
          <GroupChat />
          <IllustrationNote className="mt-3 text-center lg:text-left">Illustration · try Approve or Deny</IllustrationNote>
        </div>
        <div className="lg:hidden">
          <ChannelRoster />
        </div>
      </div>
    </section>
  )
}

function ChannelRoster() {
  return (
    <div>
      <p className="text-[13px] font-medium text-cream/50">Supported today</p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {SUPPORTED.map((c) => (
          <li key={c.name} className="group flex min-h-14 items-center gap-3 rounded-2xl bg-panel px-3 py-2.5 transition-colors duration-200 hover:bg-panel-2">
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-[28%] text-white" style={{ background: c.brand }}>
              {c.path ? (
                <BrandGlyph path={c.path} className="size-[17px]" />
              ) : "glyph" in c && c.glyph === "hash" ? (
                <Hash className="size-4" strokeWidth={2.6} />
              ) : (
                <MessageCircle className="size-4" strokeWidth={2.4} />
              )}
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] leading-tight font-medium text-cream">{c.name}</span>
              <span className="block text-[12px] leading-snug text-cream/55 max-sm:hidden">Replies in {c.render}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-[13px] font-medium text-cream/50">In development</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {DEV_CHANNELS.map((c) => (
          <li key={c} className="rounded-full bg-cream/[0.06] px-2.5 py-1 text-[12.5px] text-cream/55">
            {c}
          </li>
        ))}
      </ul>
      <a
        href={LINKS.channels}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex min-h-10 items-center text-[13px] text-ember underline decoration-ember/30 underline-offset-4 transition-colors duration-200 hover:text-cream hover:decoration-cream/50"
      >
        What each status means →
      </a>
    </div>
  )
}
