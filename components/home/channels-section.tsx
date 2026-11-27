import { ArrowUpRight, Hash, Mail, Webhook } from "lucide-react"

import { withBase } from "@/lib/path"
import { si_imessage, si_matrix, si_mattermost, si_nextcloud, si_qq, si_signal } from "@/lib/brand-paths"
import { LINKS } from "@/lib/site"
import { BrandGlyph, SectionHead } from "@/components/home/shared"
import { AppIcon, type AppId } from "@/components/home/app-icon"
import { GroupChat } from "@/components/home/group-chat"

/**
 * S2 — channels and the approval gate, the first section of the night.
 * The Telegram group demo on the left; on the right the six supported
 * channels with their real app icons and reply format, and the eleven still
 * in development with their marks (README "Channels",
 * docs/reference/channels.md §0).
 */

const SUPPORTED: { name: string; render: string; app: AppId }[] = [
  { name: "Telegram", render: "HTML", app: "telegram" },
  { name: "Discord", render: "Markdown", app: "discord" },
  { name: "Slack", render: "mrkdwn", app: "slack" },
  { name: "WhatsApp Cloud", render: "WhatsApp markup", app: "whatsapp" },
  { name: "WhatsApp Web", render: "WhatsApp markup", app: "whatsapp" },
  { name: "Lark / Feishu", render: "plain text", app: "lark" },
]

/** In development. Brand marks from Simple Icons (CC0), DingTalk's and Linq's own icons; protocols get a plain glyph. */
const DEV: { name: string; mark: React.ReactNode }[] = [
  { name: "Mattermost", mark: <BrandGlyph path={si_mattermost} className="size-full text-[#3d8bff]" /> },
  // eslint-disable-next-line @next/next/no-img-element -- static app icon
  { name: "DingTalk", mark: <img src={withBase("/home/v2/dingtalk-app.webp")} alt="" width={48} height={48} className="size-full" /> },
  { name: "Signal", mark: <BrandGlyph path={si_signal} className="size-full text-[#6c74ff]" /> },
  { name: "Email", mark: <Mail className="size-full text-cream/70" /> },
  { name: "IRC", mark: <Hash className="size-full text-cream/70" /> },
  { name: "QQ", mark: <BrandGlyph path={si_qq} className="size-full text-[#1EBAFC]" /> },
  // eslint-disable-next-line @next/next/no-img-element -- static mark
  { name: "Linq", mark: <img src={withBase("/home/v2/linq-mark.webp")} alt="" width={32} height={32} className="size-full" /> },
  { name: "Nextcloud Talk", mark: <BrandGlyph path={si_nextcloud} className="size-full text-[#2a9df4]" /> },
  { name: "iMessage", mark: <BrandGlyph path={si_imessage} className="size-full text-[#34DA50]" /> },
  { name: "Webhook", mark: <Webhook className="size-full text-cream/70" /> },
  { name: "Matrix", mark: <BrandGlyph path={si_matrix} className="size-full text-cream" /> },
]

export function ChannelsSection() {
  return (
    <section id="channels" aria-labelledby="channels-title" data-nav-dark className="relative px-5 pt-6 pb-20 sm:px-8 lg:pt-4 lg:pb-28">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-20">
        <div className="lg:order-2">
          <SectionHead
            id="channels-title"
            title="Made for group chats."
            lead="Anyone in a group can type. Only owners can approve what the agent runs."
          />
          <div className="mt-10 max-lg:hidden">
            <ChannelRoster />
          </div>
        </div>
        <div className="lg:order-1">
          <GroupChat />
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
      <p className="text-[13px] font-medium text-cream/60">Supported today</p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {SUPPORTED.map((c) => (
          <li key={c.name} className="flex min-h-14 items-start gap-3 rounded-2xl bg-panel px-3 py-2.5 transition-colors duration-200 hover:bg-panel-2">
            <AppIcon app={c.app} className="size-8" />
            <span className="min-w-0 pt-px">
              <span className="block text-[14px] leading-[1.25] font-medium text-cream">{c.name}</span>
              <span className="block text-[12px] leading-snug text-cream/55 max-sm:hidden">Replies in {c.render}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-[13px] font-medium text-cream/60">In development</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {DEV.map((c) => (
          <li key={c.name} className="flex items-center gap-1.5 rounded-full bg-cream/[0.06] py-1 pr-2.5 pl-2 text-[12.5px] text-cream/70">
            <span aria-hidden="true" className="inline-flex size-3.5 shrink-0">
              {c.mark}
            </span>
            {c.name}
          </li>
        ))}
      </ul>
      <a
        href={LINKS.channels}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex min-h-10 items-center gap-1 text-[13px] text-ember underline decoration-ember/30 underline-offset-4 transition-colors duration-200 hover:text-cream hover:decoration-cream/50"
      >
        What each status means, on GitHub
        <ArrowUpRight aria-hidden="true" className="size-3.5" />
      </a>
    </div>
  )
}
