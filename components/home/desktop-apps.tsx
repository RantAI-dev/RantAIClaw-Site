import {
  Archive,
  AtSign,
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  Calendar,
  ChevronDown,
  CircleFadingPlus,
  CircleUser,
  Clock,
  Ellipsis,
  FileText,
  Hash,
  Headphones,
  House,
  LayoutGrid,
  Menu,
  MessageCircle,
  MessagesSquare,
  Mic,
  Paperclip,
  Phone,
  Plus,
  Search,
  Settings,
  Smile,
  SquarePen,
  Users,
  Volume2,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  ChatScreen,
  DISCORD_FONT,
  Doodles,
  SLACK_FONT,
  SYSTEM_FONT,
  TG,
  TgAvatar,
  TgBubble,
  TgServicePill,
  tgVars,
  type ChatLine,
  type SkinId,
} from "@/components/home/chat-skins"

/**
 * Each chat app's own desktop window on macOS, drawn in HTML/CSS with our
 * own demo content (no names, avatars or messages from real accounts): the
 * traffic lights sit in the app's own rail or top bar, as they do in the
 * real apps, and there is no separate title bar. The layout is compact for
 * the stage, and the chat list folds away when the window gets narrow, as
 * the real apps do. Our bot's conversation is the selected chat.
 *
 * - Telegram (2026 macOS): folder rail, a rounded "Chats" panel with search
 *   and tabs, and the conversation with a floating header pill, separate
 *   round buttons and a floating composer, on a near-black window.
 * - WhatsApp (macOS): icon sidebar, the Chats column (⋯, green +, search,
 *   Archived), the conversation with its doodle wallpaper.
 * - Discord: server rail, channel list with the user panel, the channel.
 * - Slack: a tinted top bar with search, the workspace rail, the sidebar
 *   and the channel on rounded panels.
 * - Lark: nav rail, chat list, the group chat.
 *
 * Elements marked data-drag move the window.
 */

type Props = { app: SkinId; lines: ChatLine[]; typing: boolean; fresh: boolean; lights: React.ReactNode }

/** The chat list folds away below this window width (container query). */
const LIST = "@max-[600px]:hidden"

function Badge({ n, className }: { n: number; className?: string }) {
  return <span className={cn("grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[11px] leading-none font-semibold", className)}>{n}</span>
}

type Row = { name: string; text: string; time: string; av: [string, string, string]; unread?: number; on?: boolean }

/* ------------------------------------------------------------------ */
/* Telegram                                                            */
/* ------------------------------------------------------------------ */

const TG_ROWS: Row[] = [
  { name: "Atlas", text: "Done. I'll message you here at 09:00…", time: "18:41", av: ["A", "#72d5fd", "#2a9ef1"], on: true },
  { name: "Family", text: "Mum: Dinner on Sunday?", time: "18:12", av: ["F", "#ffcd6a", "#ffa85c"], unread: 3 },
  { name: "Nadia", text: "Sent the slides", time: "17:40", av: ["N", "#a0de7e", "#54cb68"] },
  { name: "Book club", text: "Next pick: anything by Le Guin", time: "Tue", av: ["B", "#e0a2f3", "#d669ed"], unread: 1 },
  { name: "Saved Messages", text: "Passport renewal checklist", time: "Mon", av: ["S", "#72d5fd", "#2a9ef1"] },
]

function TelegramDesktop({ lines, typing, fresh, lights }: Props) {
  const folder = (Icon: typeof MessageCircle, label: string, on?: boolean, n?: number) => (
    <span className={cn("relative flex w-full flex-col items-center gap-0.5 py-1.5 text-[10.5px] font-medium", on ? "text-[#4e9ef8]" : "text-[#98989f]")}>
      <Icon className="size-[22px]" strokeWidth={1.9} />
      {label}
      {n ? <Badge n={n} className="absolute top-0.5 right-2 bg-[#1f6fd0] text-white" /> : null}
    </span>
  )
  return (
    <div className="flex size-full gap-1.5 bg-[#0b0b0c] p-1.5 text-[#f5f5f5]" style={{ fontFamily: SYSTEM_FONT }}>
      <div className="flex w-[62px] shrink-0 flex-col items-center">
        <div data-drag="" className="flex h-8 w-full items-center pl-2.5">
          {lights}
        </div>
        <div aria-hidden="true" className="mt-2 flex w-full flex-col items-center gap-1.5">
          {folder(MessageCircle, "All Chats", true, 4)}
          {folder(Bot, "Bots")}
          {folder(Briefcase, "Work", false, 1)}
        </div>
        <span className="flex-1" />
        <Settings aria-hidden="true" className="mb-3 size-[22px] text-[#98989f]" strokeWidth={1.9} />
      </div>

      <div aria-hidden="true" className={cn("flex w-[clamp(190px,32%,240px)] shrink-0 flex-col overflow-hidden rounded-[14px] bg-[#1c1c1e]", LIST)}>
        <div data-drag="" className="flex h-11 shrink-0 items-center justify-between px-3.5">
          <span className="text-[17px] font-bold">Chats</span>
          <SquarePen className="size-[18px] text-[#4e9ef8]" />
        </div>
        <span className="mx-2.5 mb-1.5 flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#2c2c2e] px-3 text-[13px] text-[#98989f]">
          <Search className="size-3.5" />
          Search (⌘K)
        </span>
        <ul className="min-h-0 flex-1 overflow-hidden px-1.5">
          {TG_ROWS.map((r) => (
            <li key={r.name} className={cn("flex items-center gap-2.5 rounded-[10px] px-2 py-[7px]", r.on && "bg-[#1f5fd6]")}>
              <TgAvatar text={r.av[0]} from={r.av[1]} to={r.av[2]} size={40} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className={cn("truncate text-[14px] font-semibold", r.on && "text-white")}>{r.name}</span>
                  <span className={cn("ml-auto shrink-0 text-[11.5px]", r.on ? "text-white/90" : "text-[#98989f]")}>{r.time}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className={cn("truncate text-[13px]", r.on ? "text-white/90" : "text-[#98989f]")}>{r.text}</span>
                  {r.unread ? <Badge n={r.unread} className="ml-auto bg-[#1f6fd0] text-white" /> : null}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex h-12 shrink-0 items-center justify-around text-[10px] text-[#98989f]">
          <span className="flex flex-col items-center gap-0.5"><CircleUser className="size-5" />Profile</span>
          <span className="flex flex-col items-center gap-0.5 text-[#4e9ef8]"><MessageCircle className="size-5" />Chats</span>
          <span className="flex flex-col items-center gap-0.5"><Settings className="size-5" />Settings</span>
        </div>
      </div>

      {/* The conversation: a rounded surface with floating controls. */}
      <div className="relative isolate flex min-w-0 flex-1 flex-col overflow-hidden rounded-[14px]" style={tgVars("dark")}>
        <Doodles stroke={TG.doodle("dark")} />
        <div data-drag="" className="relative z-10 flex shrink-0 items-center gap-2 px-3 pt-2.5">
          <span className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-[#1c1c1e]/90 pr-4 pl-1.5 shadow-[0_2px_10px_rgb(0_0_0/0.35)] backdrop-blur-md">
            <TgAvatar text="A" from="#72d5fd" to="#2a9ef1" size={34} />
            <span className="min-w-0">
              <span className="block truncate text-[14.5px] leading-tight font-semibold">Atlas</span>
              <span className="block truncate text-[12.5px] leading-tight" style={{ color: typing ? "var(--tg-accent)" : "var(--tg-sub)" }}>
                {typing ? "typing…" : "bot"}
              </span>
            </span>
          </span>
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#1c1c1e]/90 text-[#d0d0d5] shadow-[0_2px_10px_rgb(0_0_0/0.35)]">
            <Search className="size-[18px]" />
          </span>
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#1c1c1e]/90 text-[#d0d0d5] shadow-[0_2px_10px_rgb(0_0_0/0.35)]">
            <Ellipsis className="size-[18px]" />
          </span>
        </div>
        <ol className="relative flex min-h-0 flex-1 flex-col justify-start gap-2 overflow-hidden px-3 pt-3 pb-2 pr-[9%]">
          <TgServicePill>Today</TgServicePill>
          {lines.map((l, i) => (
            <TgBubble key={i} line={l} fresh={fresh} />
          ))}
        </ol>
        <div aria-hidden="true" className="relative flex shrink-0 items-center gap-1.5 px-2.5 pb-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#1c1c1e]/90 text-[#d0d0d5]">
            <Menu className="size-[18px]" />
          </span>
          <span className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-[#1c1c1e]/90 px-3.5 text-[#98989f]">
            <Paperclip className="size-[18px] shrink-0 -rotate-45" />
            <span className="flex-1 truncate text-[14px]">Write a message…</span>
            <Smile className="size-[18px] shrink-0" />
          </span>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#1c1c1e]/90 text-[#4e9ef8]">
            <Mic className="size-[18px]" />
          </span>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* WhatsApp                                                            */
/* ------------------------------------------------------------------ */

const WA_ROWS: Row[] = [
  { name: "Corner Bikes", text: "Yes, 10:00 to 16:00. Want me to…", time: "19:18", av: ["CB", "#5fb39a", "#2f8a70"], on: true },
  { name: "Climbing crew", text: "Sam: Saturday 8am at the wall?", time: "18:57", av: ["C", "#8e7cc3", "#6a55b0"], unread: 5 },
  { name: "Dentist", text: "Your appointment is confirmed", time: "17:02", av: ["D", "#6fa8dc", "#3d85c6"] },
  { name: "Mum", text: "Photo", time: "Yesterday", av: ["M", "#e69138", "#c76f17"], unread: 2 },
  { name: "Flat 4B", text: "Bins go out tonight", time: "Tue", av: ["F", "#93c47d", "#6aa84f"] },
]

function WhatsAppDesktop({ lines, typing, fresh, lights }: Props) {
  const side = (Icon: typeof MessageCircle, on?: boolean, n?: number) => (
    <span className={cn("relative grid size-10 place-items-center rounded-full", on ? "bg-[#2a3942] text-[#e9edef]" : "text-[#aebac1]")}>
      <Icon className="size-[21px]" strokeWidth={1.8} />
      {n ? <Badge n={n} className="absolute -top-0.5 -right-0.5 bg-[#21c063] text-[#111b21]" /> : null}
    </span>
  )
  return (
    <div className="flex size-full bg-[#111b21] text-[#e9edef]" style={{ fontFamily: SYSTEM_FONT }}>
      <div className="flex w-[72px] shrink-0 flex-col items-center border-r border-[#222d34] bg-[#202c33]">
        <div data-drag="" className="flex h-9 w-full items-center pl-3.5">
          {lights}
        </div>
        <div aria-hidden="true" className="mt-2 flex flex-col items-center gap-2">
          {side(MessageCircle, true, 7)}
          {side(CircleFadingPlus)}
          {side(Users)}
          {side(Phone)}
        </div>
        <span className="flex-1" />
        <div aria-hidden="true" className="mb-3 flex flex-col items-center gap-2">
          {side(Settings)}
          <TgAvatar text="Y" from="#8696a0" to="#667781" size={30} />
        </div>
      </div>

      <div aria-hidden="true" className={cn("flex w-[clamp(200px,34%,260px)] shrink-0 flex-col overflow-hidden border-r border-[#222d34]", LIST)}>
        <div data-drag="" className="flex h-[54px] shrink-0 items-center gap-3 px-4">
          <span className="flex-1 text-[20px] font-bold">Chats</span>
          <Ellipsis className="size-5 text-[#aebac1]" />
          <span className="grid size-7 place-items-center rounded-full bg-[#21c063] text-[#111b21]">
            <Plus className="size-4" strokeWidth={2.6} />
          </span>
        </div>
        <span className="mx-3 flex h-[34px] shrink-0 items-center gap-2.5 rounded-full bg-[#202c33] px-3 text-[13.5px] text-[#a3b5bd]">
          <Search className="size-4" />
          Search
        </span>
        <span className="mt-1.5 flex h-10 shrink-0 items-center gap-4 px-5 text-[14px] text-[#e9edef]">
          <Archive className="size-[17px] text-[#21c063]" />
          Archived
        </span>
        <ul className="min-h-0 flex-1 overflow-hidden">
          {WA_ROWS.map((r) => (
            <li key={r.name} className={cn("mx-1.5 flex items-center gap-3 rounded-[10px] px-2.5 py-2", r.on && "bg-[#2a3942]")}>
              <TgAvatar text={r.av[0]} from={r.av[1]} to={r.av[2]} size={42} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="truncate text-[15px]">{r.name}</span>
                  <span className={cn("ml-auto shrink-0 text-[11.5px]", r.unread ? "text-[#21c063]" : "text-[#8696a0]")}>{r.time}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className={cn("truncate text-[13px]", r.on ? "text-[#aebac1]" : "text-[#8696a0]")}>{r.text}</span>
                  {r.unread ? <Badge n={r.unread} className="ml-auto bg-[#21c063] text-[#111b21]" /> : null}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <ChatScreen desktop app="whatsapp" lines={lines} typing={typing} fresh={fresh} className="min-w-0 flex-1" listClass="justify-start pr-[9%]" />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Discord                                                             */
/* ------------------------------------------------------------------ */

function DiscordDesktop({ lines, typing, fresh, lights }: Props) {
  const server = (label: string, bg: string, on?: boolean) => (
    <span className="relative flex w-full justify-center">
      {on && <span className="absolute top-1/2 left-0 h-9 w-1 -translate-y-1/2 rounded-r-full bg-white" />}
      <span className={cn("grid size-10 place-items-center text-[14px] font-semibold text-white", on ? "rounded-[12px]" : "rounded-full")} style={{ background: bg }}>
        {label}
      </span>
    </span>
  )
  const channel = (name: string, on?: boolean, Icon: typeof Hash = Hash) => (
    <span className={cn("mx-2 flex h-8 items-center gap-1.5 rounded-[6px] px-2 text-[15px]", on ? "bg-[#404249] text-white" : "text-[#949ba4]")}>
      <Icon className="size-5 shrink-0 text-[#80848e]" />
      <span className="truncate">{name}</span>
    </span>
  )
  return (
    <div className="flex size-full bg-[#1e1f22]" style={{ fontFamily: DISCORD_FONT }}>
      <div className="flex w-[64px] shrink-0 flex-col items-center">
        <div data-drag="" className="flex h-8 w-full items-center pl-2.5">
          {lights}
        </div>
        <div aria-hidden="true" className="mt-1.5 flex w-full flex-col items-center gap-2">
          <span className="grid size-10 place-items-center rounded-full bg-[#313338] text-[#dbdee1]">
            <MessagesSquare className="size-5" />
          </span>
          <span className="h-0.5 w-8 rounded-full bg-[#35363c]" />
          {server("AH", "#5865f2", true)}
          {server("DS", "#3ba55c")}
          {server("GF", "#eb459e")}
          <span className="grid size-10 place-items-center rounded-full bg-[#313338] text-[#23a559]">
            <Plus className="size-5" />
          </span>
        </div>
      </div>
      <div aria-hidden="true" className={cn("flex w-[clamp(170px,30%,232px)] shrink-0 flex-col overflow-hidden rounded-tl-[10px] bg-[#2b2d31] text-[#949ba4]", LIST)}>
        <div data-drag="" className="flex h-12 shrink-0 items-center justify-between border-b border-[#1f2023] px-4 text-[15px] font-semibold text-[#f2f3f5]">
          Atlas HQ
          <ChevronDown className="size-[18px]" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden pt-3">
          <span className="flex items-center gap-0.5 px-2 pb-1 text-[11.5px] font-semibold uppercase">
            <ChevronDown className="size-3" />
            Text channels
          </span>
          {channel("announcements")}
          {channel("general")}
          {channel("help", true)}
          {channel("showcase")}
          <span className="flex items-center gap-0.5 px-2 pt-3 pb-1 text-[11.5px] font-semibold uppercase">
            <ChevronDown className="size-3" />
            Voice channels
          </span>
          {channel("Lounge", false, Volume2)}
        </div>
        <div className="flex h-[52px] shrink-0 items-center gap-2 bg-[#232428] px-2">
          <span className="relative">
            <TgAvatar text="Y" from="#5865f2" to="#5865f2" size={32} />
            <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-[2.5px] border-[#232428] bg-[#23a559]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] leading-tight font-semibold text-[#f2f3f5]">you</span>
            <span className="block truncate text-[11.5px] leading-tight">Online</span>
          </span>
          <Mic className="size-[18px] shrink-0" />
          <Headphones className="size-[18px] shrink-0" />
          <Settings className="size-[18px] shrink-0" />
        </div>
      </div>
      <ChatScreen desktop app="discord" lines={lines} typing={typing} fresh={fresh} className="min-w-0 flex-1" listClass="justify-start pr-[9%]" />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Slack                                                               */
/* ------------------------------------------------------------------ */

function SlackDesktop({ lines, typing, fresh, lights }: Props) {
  const rail = (Icon: typeof House, label: string, on?: boolean) => (
    <span className="flex flex-col items-center gap-0.5 text-[11px] font-bold text-[#f9edf9]">
      <span className={cn("grid size-9 place-items-center rounded-[8px]", on && "bg-white/[0.18]")}>
        <Icon className="size-5" strokeWidth={1.9} />
      </span>
      {label}
    </span>
  )
  const ch = (name: string, on?: boolean, bold?: boolean) => (
    <span className={cn("mx-2 flex h-7 items-center gap-2 rounded-[6px] px-2.5 text-[14.5px]", on ? "bg-[#cdb5ce]/25 text-white" : bold ? "font-bold text-white" : "text-[#c9bcca]")}>
      <Hash className="size-[15px] shrink-0" strokeWidth={2.4} />
      <span className="truncate">{name}</span>
    </span>
  )
  return (
    <div className="flex size-full flex-col bg-[#3b0d3c]" style={{ fontFamily: SLACK_FONT }}>
      <div data-drag="" className="flex h-[38px] shrink-0 items-center gap-3 px-3">
        {lights}
        <span aria-hidden="true" className="ml-1 flex items-center gap-2.5 text-[#e8d9e8]/70">
          <Clock className="size-4" />
        </span>
        <span aria-hidden="true" className="mx-auto flex h-[26px] w-[min(52%,420px)] items-center gap-2 rounded-[6px] bg-white/[0.16] px-2.5 text-[13px] text-[#f2e8f2]">
          <Search className="size-3.5 shrink-0" />
          <span className="truncate">Search Northwind</span>
        </span>
        <span className="w-[52px]" />
      </div>
      <div className="flex min-h-0 flex-1">
        <div aria-hidden="true" className="flex w-[64px] shrink-0 flex-col items-center gap-3 pt-1">
          <span className="grid size-9 place-items-center rounded-[9px] bg-[#e8912d] text-[15px] font-black text-white">N</span>
          {rail(House, "Home", true)}
          {rail(MessageCircle, "DMs")}
          {rail(Bell, "Activity")}
          {rail(Ellipsis, "More")}
        </div>
        <div className="mr-1.5 mb-1.5 flex min-w-0 flex-1 overflow-hidden rounded-[10px] bg-[#1a1d21]">
          <div aria-hidden="true" className={cn("flex w-[clamp(170px,30%,236px)] shrink-0 flex-col overflow-hidden bg-[#2a1d2c] text-[#c9bcca]", LIST)}>
            <div data-drag="" className="flex h-[49px] shrink-0 items-center gap-1 px-4 text-[17px] font-black text-white">
              Northwind
              <ChevronDown className="size-4" />
              <SquarePen className="ml-auto size-[17px] text-[#c9bcca]" />
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden pt-1">
              <span className="mx-2 flex h-7 items-center gap-2 px-2.5 text-[14.5px]"><MessagesSquare className="size-[15px]" />Threads</span>
              <span className="mx-2 flex h-7 items-center gap-2 px-2.5 text-[14.5px]"><AtSign className="size-[15px]" />Mentions</span>
              <span className="flex items-center gap-1 px-4 pt-3 pb-1 text-[14px]"><ChevronDown className="size-3.5" />Channels</span>
              {ch("design")}
              {ch("eng-standup", true)}
              {ch("general", false, true)}
              {ch("random")}
              <span className="flex items-center gap-1 px-4 pt-3 pb-1 text-[14px]"><ChevronDown className="size-3.5" />Apps</span>
              <span className="mx-2 flex h-7 items-center gap-2 px-2.5 text-[14.5px]">
                <span className="size-4 rounded-[4px] bg-[#1769a6]" />
                Atlas
              </span>
            </div>
          </div>
          <ChatScreen desktop app="slack" lines={lines} typing={typing} fresh={fresh} className="min-w-0 flex-1" listClass="justify-start pr-[7%]" />
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Lark                                                                */
/* ------------------------------------------------------------------ */

const LARK_ROWS: Row[] = [
  { name: "Product team", text: "Atlas: Ship v2 on the 14th. Rina…", time: "19:30", av: ["P", "#4c88ff", "#4c88ff"], on: true },
  { name: "Rina", text: "Release notes draft is up", time: "18:20", av: ["R", "#2bac76", "#2bac76"], unread: 2 },
  { name: "Design review", text: "Mei: New icons are in Figma", time: "16:05", av: ["D", "#f08c2e", "#f08c2e"] },
  { name: "Approvals", text: "Leave request approved", time: "Mon", av: ["A", "#7f3bf5", "#7f3bf5"] },
]

function LarkDesktop({ lines, typing, fresh, lights }: Props) {
  const nav = (Icon: typeof House, on?: boolean, n?: number) => (
    <span className={cn("relative grid size-10 place-items-center rounded-[10px]", on ? "bg-[#4c88ff]/20 text-[#4c88ff]" : "text-[#a6a6a6]")}>
      <Icon className="size-[21px]" strokeWidth={1.9} />
      {n ? <Badge n={n} className="absolute -top-0.5 -right-0.5 bg-[#d83931] text-white" /> : null}
    </span>
  )
  return (
    <div className="flex size-full bg-[#1a1a1a] text-[#ebebeb]" style={{ fontFamily: SYSTEM_FONT }}>
      <div className="flex w-[72px] shrink-0 flex-col items-center">
        <div data-drag="" className="flex h-9 w-full items-center pl-2.5">
          {lights}
        </div>
        <div aria-hidden="true" className="mt-1 flex flex-col items-center gap-2.5">
          <TgAvatar text="Y" from="#4c88ff" to="#3370ff" size={32} />
          {nav(MessageCircle, true, 2)}
          {nav(Calendar)}
          {nav(FileText)}
          {nav(BookOpen)}
          {nav(LayoutGrid)}
        </div>
      </div>
      <div aria-hidden="true" className={cn("flex w-[clamp(190px,32%,248px)] shrink-0 flex-col overflow-hidden rounded-tl-[10px] bg-[#232323]", LIST)}>
        <div data-drag="" className="flex h-14 shrink-0 items-center gap-2 px-3">
          <span className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-[8px] bg-[#2e2e2e] px-2.5 text-[13px] text-[#a6a6a6]">
            <Search className="size-3.5 shrink-0" />
            Search
          </span>
          <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#2e2e2e] text-[#a6a6a6]">
            <Plus className="size-4" />
          </span>
        </div>
        <ul className="min-h-0 flex-1 overflow-hidden px-1.5">
          {LARK_ROWS.map((r) => (
            <li key={r.name} className={cn("flex items-center gap-2.5 rounded-[8px] px-2 py-2", r.on && "bg-[#2f3a52]")}>
              <span className="grid size-10 shrink-0 place-items-center rounded-[10px] text-[15px] font-medium text-white" style={{ background: r.av[1] }}>
                {r.av[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="truncate text-[14px]">{r.name}</span>
                  <span className="ml-auto shrink-0 text-[11.5px] text-[#a6a6a6]">{r.time}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="truncate text-[12.5px] text-[#a6a6a6]">{r.text}</span>
                  {r.unread ? <Badge n={r.unread} className="ml-auto bg-[#d83931] text-white" /> : null}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <ChatScreen desktop app="lark" lines={lines} typing={typing} fresh={fresh} className="min-w-0 flex-1" listClass="justify-start pr-[9%]" />
    </div>
  )
}

export function DesktopApp(p: Props) {
  if (p.app === "telegram") return <TelegramDesktop {...p} />
  if (p.app === "whatsapp") return <WhatsAppDesktop {...p} />
  if (p.app === "discord") return <DiscordDesktop {...p} />
  if (p.app === "slack") return <SlackDesktop {...p} />
  return <LarkDesktop {...p} />
}
