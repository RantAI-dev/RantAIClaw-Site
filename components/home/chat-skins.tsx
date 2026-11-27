import {
  ArrowLeft,
  AtSign,
  Bell,
  Bold,
  Camera,
  ChevronDown,
  Code,
  Gift,
  Hash,
  Headphones,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Mic,
  MoreVertical,
  Paperclip,
  Phone,
  Pin,
  Plus,
  Search,
  SendHorizontal,
  Smile,
  Sticker,
  Strikethrough,
  Type,
  Users,
  Video,
} from "lucide-react"

import { useId } from "react"

import { cn } from "@/lib/utils"

/**
 * Look-alikes of each chat app's own chat screen, in that app's default
 * theme, font and palette, drawn in HTML/CSS (no app images are copied; the
 * wallpapers are our own doodles). Palettes, from each app's current
 * default theme:
 *
 * - Telegram (Day): header #fff, title #000, meta #707579, accent #3390ec,
 *   wallpaper gradient #dbddbb/#6ba587/#d5d88d/#88b884, incoming #fff,
 *   outgoing #eeffde, outgoing meta/ticks #4fae4e, names per user.
 * - WhatsApp (light): header #008069 with white text, wallpaper #efeae2,
 *   incoming #fff, outgoing #d9fdd3, text #111b21, meta #667781, read ticks
 *   #53bdeb, send/mic #00a884.
 * - Discord (dark): chat #313338, header text #f2f3f5, muted #949ba4 /
 *   #b5bac1, body #dbdee1, composer #383a40, APP tag #5865f2.
 * - Slack (light): chat #fff, text #1d1c1d, meta #616061, hairlines
 *   rgba(29,28,29,.13), mention #1264a3 on rgba(29,155,209,.1), send #007a5a.
 * - Lark (light): chat #fff, text #1f2329, meta #8f959e / #646a73, others'
 *   bubbles #f2f3f5, own #e1eaff, accent #3370ff, composer border #dee0e3.
 *
 * Fonts: Telegram, WhatsApp and Lark use the platform's system font; Slack
 * uses Lato (self-hosted, loaded only when the Slack skin is on screen);
 * Discord's gg sans is proprietary, so it falls back the way Discord's own
 * CSS does: "gg sans", "Noto Sans", "Helvetica Neue", Helvetica, Arial.
 */

export const SYSTEM_FONT = '-apple-system, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
export const DISCORD_FONT = '"gg sans", "Noto Sans", "Helvetica Neue", Helvetica, Arial, sans-serif'
export const SLACK_FONT = 'Lato, "Helvetica Neue", Helvetica, "Segoe UI", Arial, sans-serif'

/** Our own doodle tile for chat wallpapers: simple shapes, drawn here. */
function doodles(stroke: string) {
  const s = encodeURIComponent(stroke)
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' fill='none' stroke='${s}' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='24' cy='26' r='7'/%3E%3Cpath d='M70 18l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'/%3E%3Cpath d='M118 30c6-8 14-8 20 0s14 8 20 0'/%3E%3Crect x='30' y='78' width='14' height='14' rx='3' transform='rotate(18 37 85)'/%3E%3Cpath d='M92 92c-4-5-11-2-9 4 1 4 9 9 9 9s8-5 9-9c2-6-5-9-9-4z'/%3E%3Ccircle cx='148' cy='84' r='2'/%3E%3Ccircle cx='158' cy='92' r='2'/%3E%3Cpath d='M20 140a12 12 0 1 0 14-12 9 9 0 1 1-14 12z'/%3E%3Cpath d='M80 146h22M91 135v22'/%3E%3Cpath d='M130 150l10-14 10 14z'/%3E%3C/svg%3E")`
}

/**
 * The same doodles as an inline SVG pattern: a pattern is not an image, so
 * the browser never takes the wallpaper for the page's largest paint.
 */
export function Doodles({ stroke }: { stroke: string }) {
  const id = useId().replace(/:/g, "")
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full">
      <defs>
        <pattern id={`d${id}`} width="180" height="180" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="24" cy="26" r="7" />
            <path d="M70 18l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />
            <path d="M118 30c6-8 14-8 20 0s14 8 20 0" />
            <rect x="30" y="78" width="14" height="14" rx="3" transform="rotate(18 37 85)" />
            <path d="M92 92c-4-5-11-2-9 4 1 4 9 9 9 9s8-5 9-9c2-6-5-9-9-4z" />
            <circle cx="148" cy="84" r="2" />
            <circle cx="158" cy="92" r="2" />
            <path d="M20 140a12 12 0 1 0 14-12 9 9 0 1 1-14 12z" />
            <path d="M80 146h22M91 135v22" />
            <path d="M130 150l10-14 10 14z" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#d${id})`} />
    </svg>
  )
}

export type ChatLine = {
  side: "in" | "out"
  name?: string
  nameColor?: string
  avatar?: { text: string; from: string; to: string }
  /** Title shown at the right of the name, as Telegram shows admin titles. */
  title?: string
  body: React.ReactNode
  time: string
  /** Telegram/WhatsApp: show the avatar on the last bubble of a run. */
  last?: boolean
  bot?: boolean
}

/* ------------------------------------------------------------------ */
/* Telegram                                                            */
/* ------------------------------------------------------------------ */

const TG_GRADIENT = `radial-gradient(120% 90% at 0% 0%, #dbddbb 0%, rgba(219,221,187,0) 60%), radial-gradient(110% 80% at 100% 20%, #6ba587 0%, rgba(107,165,135,0) 60%), radial-gradient(100% 90% at 20% 100%, #d5d88d 0%, rgba(213,216,141,0) 60%), linear-gradient(160deg, #c6d4a0, #88b884)`
export const TG = { wallpaper: `${doodles("rgba(46,84,44,0.13)")}, ${TG_GRADIENT}` }

function TgTail({ side, color }: { side: "in" | "out"; color: string }) {
  return (
    <svg
      viewBox="0 0 9 17"
      aria-hidden="true"
      className={cn("absolute bottom-0 h-[17px] w-[9px]", side === "in" ? "-left-[8px]" : "-right-[8px] -scale-x-100")}
    >
      <path fill={color} d="M9 0v17H1.6c-1 0-1.5-1.1-.8-1.8C4.2 11.9 8.3 7.3 9 0z" />
    </svg>
  )
}

export function TgAvatar({ text, from, to, size = 34 }: { text: string; from: string; to: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.4, background: `linear-gradient(180deg, ${from}, ${to})` }}
    >
      {text}
    </span>
  )
}

export function TgBubble({ line, group, fresh, asDiv }: { line: ChatLine; group?: boolean; fresh?: boolean; asDiv?: boolean }) {
  const Tag = asDiv ? "div" : "li"
  const out = line.side === "out"
  const bg = out ? "#eeffde" : "#ffffff"
  const showTail = line.last !== false
  return (
    <Tag className={cn("flex items-end gap-2", out ? "justify-end pl-12" : "pr-10", fresh && "cl-msg-in")} style={{ fontFamily: SYSTEM_FONT }}>
      {group && !out && (
        <span className="w-[34px] shrink-0">{line.last !== false && line.avatar && <TgAvatar {...line.avatar} />}</span>
      )}
      <div
        className={cn(
          "relative max-w-[min(85%,340px)] px-[9px] pt-[5px] pb-[6px] text-[14.5px] leading-[1.35] text-black shadow-[0_1px_2px_rgba(16,35,47,0.15)] sm:text-[15px]",
          "rounded-[15px]",
          showTail && (out ? "rounded-br-[4px]" : "rounded-bl-[4px]")
        )}
        style={{ background: bg }}
      >
        {showTail && <TgTail side={line.side} color={bg} />}
        {group && !out && line.name && (
          <p className="flex items-baseline gap-2 text-[13.5px] leading-tight font-semibold" style={{ color: line.nameColor }}>
            {line.name}
            {line.title && <span className="ml-auto pl-3 text-[12px] font-normal text-[#686c72]">{line.title}</span>}
          </p>
        )}
        <div className="[overflow-wrap:anywhere]">
          {line.body}
          {/* Space for the time (and ticks), the way Telegram floats it at the bubble's end. */}
          <span aria-hidden="true" className={cn("inline-block", out ? "w-[64px]" : "w-[44px]")} />
        </div>
        <span
          className="absolute right-[9px] bottom-[4px] flex items-center gap-0.5 text-[12px] leading-none"
          style={{ color: out ? "#27772a" : "#686c72" }}
        >
          {line.time}
          {out && <TgTicks />}
        </span>
      </div>
    </Tag>
  )
}

function TgTicks() {
  return (
    <svg viewBox="0 0 18 11" aria-hidden="true" className="ml-0.5 h-[11px] w-[17px]">
      <path d="M1 6l3.2 3.2L11 2.4M7.2 9.2L14 2.4" fill="none" stroke="#27772a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function TgServicePill({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex justify-center">
      <span className="rounded-full bg-[rgba(65,92,60,0.42)] px-2.5 py-0.5 text-[13px] leading-[1.4] font-medium text-white">{children}</span>
    </li>
  )
}

export function TelegramWindow({
  title,
  subtitle,
  typing,
  avatar,
  children,
  className,
  draft,
}: {
  title: string
  subtitle: string
  typing?: string | null
  avatar: React.ReactNode
  children: React.ReactNode
  className?: string
  /** Text being typed in the composer; the mic turns into Send. */
  draft?: string
}) {
  return (
    <div className={cn("flex flex-col overflow-hidden", className)} style={{ fontFamily: SYSTEM_FONT, background: "#fff" }}>
      <div className="relative z-10 flex h-14 shrink-0 items-center gap-3 bg-white pr-2 pl-2 shadow-[0_1px_2px_rgba(16,35,47,0.12)]">
        <ArrowLeft aria-hidden="true" className="size-[22px] shrink-0 text-[#707579]" />
        {avatar}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] leading-tight font-semibold text-black">{title}</p>
          <p className="truncate text-[14px] leading-tight" style={{ color: typing ? "#3390ec" : "#707579" }}>
            {typing ?? subtitle}
          </p>
        </div>
        <Search aria-hidden="true" className="size-[22px] shrink-0 text-[#707579]" />
        <MoreVertical aria-hidden="true" className="size-[22px] shrink-0 text-[#707579]" />
      </div>
      <div className="relative isolate flex min-h-0 flex-1 flex-col" style={{ background: TG_GRADIENT }}>
        <Doodles stroke="rgba(46,84,44,0.13)" />
        {children}
        <div aria-hidden="true" className="flex shrink-0 items-end gap-2 px-2 pt-1 pb-2">
          <span className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-[22px] bg-white px-3 shadow-[0_1px_2px_rgba(16,35,47,0.15)]">
            <Smile className="size-[22px] shrink-0 text-[#707579]" />
            {draft ? (
              <span className="flex-1 truncate text-[15px] text-black">
                {draft}
                <span className="cl-caret ml-px inline-block h-[1.05em] w-px translate-y-[0.15em] bg-[#3390ec]" />
              </span>
            ) : (
              <span className="flex-1 truncate text-[15px] text-[#707579]">Message</span>
            )}
            <Paperclip className="size-[21px] shrink-0 -rotate-45 text-[#707579]" />
          </span>
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white shadow-[0_1px_2px_rgba(16,35,47,0.15)]">
            {draft ? <SendHorizontal className="size-[22px] text-[#3390ec]" /> : <Mic className="size-[22px] text-[#3390ec]" />}
          </span>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* WhatsApp                                                            */
/* ------------------------------------------------------------------ */

function WaTail({ side, color }: { side: "in" | "out"; color: string }) {
  return (
    <svg viewBox="0 0 8 13" aria-hidden="true" className={cn("absolute top-0 h-[13px] w-[8px]", side === "in" ? "-left-[8px]" : "-right-[8px] -scale-x-100")}>
      <path fill={color} d="M8 0H1.5C.3 0-.3 1.4.6 2.2L8 9.5V0z" />
    </svg>
  )
}

function WaBubble({ line, fresh }: { line: ChatLine; fresh?: boolean }) {
  const out = line.side === "out"
  const bg = out ? "#d9fdd3" : "#ffffff"
  return (
    <li className={cn("flex px-[14px]", out ? "justify-end pl-14" : "pr-12", fresh && "cl-msg-in")}>
      <div
        className={cn("relative max-w-[min(85%,340px)] rounded-[7.5px] px-[7px] pt-[6px] pb-[8px] text-[14.2px] leading-[19px] text-[#111b21] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]", out ? "rounded-tr-none" : "rounded-tl-none")}
        style={{ background: bg }}
      >
        <WaTail side={line.side} color={bg} />
        <div className="[overflow-wrap:anywhere]">
          {line.body}
          <span aria-hidden="true" className="inline-block w-[58px]" />
        </div>
        <span className="absolute right-[7px] bottom-[5px] flex items-center gap-[3px] text-[11px] leading-none text-[#53636c]">
          {line.time}
          {out && (
            <svg viewBox="0 0 16 11" aria-hidden="true" className="h-[11px] w-[16px]">
              <path d="M11.1.7L4.6 8.4 1.8 5.9M15 .7L8.5 8.4 7.2 7.2" fill="none" stroke="#53bdeb" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
      </div>
    </li>
  )
}

/* ------------------------------------------------------------------ */
/* Discord                                                             */
/* ------------------------------------------------------------------ */

function DiscordRow({ line, fresh }: { line: ChatLine; fresh?: boolean }) {
  return (
    <li className={cn("flex gap-3 px-4 py-[3px]", fresh && "cl-msg-in")}>
      {line.avatar && <TgAvatar {...line.avatar} size={40} />}
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-1.5">
          <span className="text-[15px] leading-[1.375] font-medium sm:text-[16px]" style={{ color: line.nameColor ?? "#f2f3f5" }}>
            {line.name}
          </span>
          {line.bot && (
            <span className="inline-flex h-[15px] items-center gap-0.5 rounded-[3px] bg-[#5865f2] px-1 text-[10px] leading-none font-semibold text-white">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-[10px]">
                <path d="M3 8.5l3 3 7-7" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              APP
            </span>
          )}
          <span className="ml-0.5 text-[12px] leading-[1.375] text-[#949ba4]">{line.time}</span>
        </p>
        <div className="text-[15px] leading-[1.375] text-[#dbdee1] [overflow-wrap:anywhere] sm:text-[16px]">{line.body}</div>
      </div>
    </li>
  )
}

/* ------------------------------------------------------------------ */
/* Slack                                                               */
/* ------------------------------------------------------------------ */

function SlackRow({ line, fresh }: { line: ChatLine; fresh?: boolean }) {
  return (
    <li className={cn("flex gap-2 px-5 py-2", fresh && "cl-msg-in")}>
      {line.avatar && (
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-[8px] text-[14px] font-bold text-white"
          style={{ background: line.avatar.to }}
        >
          {line.avatar.text}
        </span>
      )}
      <div className="min-w-0">
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[15px] leading-[1.4667] font-bold text-[#1d1c1d]">{line.name}</span>
          {line.bot && <span className="rounded-[3px] bg-[rgba(29,28,29,0.13)] px-1 py-px text-[10px] leading-tight font-bold text-[#454245]">APP</span>}
          <span className="text-[12px] text-[#616061]">{line.time}</span>
        </p>
        <div className="text-[15px] leading-[1.4667] text-[#1d1c1d] [overflow-wrap:anywhere]">{line.body}</div>
      </div>
    </li>
  )
}

/* ------------------------------------------------------------------ */
/* Lark                                                                */
/* ------------------------------------------------------------------ */

function LarkRow({ line, fresh }: { line: ChatLine; fresh?: boolean }) {
  const out = line.side === "out"
  return (
    <li className={cn("flex gap-2.5 px-4", out ? "flex-row-reverse" : "", fresh && "cl-msg-in")}>
      {line.avatar && <TgAvatar {...line.avatar} size={32} />}
      <div className={cn("flex min-w-0 flex-col", out ? "items-end" : "items-start")}>
        {!out && (
          <p className="mb-1 flex items-center gap-1.5 text-[12px] leading-none text-[#646a73]">
            {line.name}
            {line.bot && <span className="rounded-[3px] bg-[#f0e5ff] px-1 py-[2px] text-[10px] leading-none font-medium text-[#7f3bf5]">Bot</span>}
          </p>
        )}
        <div
          className="max-w-[min(100%,330px)] rounded-[8px] px-3 py-2 text-[14px] leading-[22px] text-[#1f2329] [overflow-wrap:anywhere]"
          style={{ background: out ? "#e1eaff" : "#f2f3f5" }}
        >
          {line.body}
        </div>
      </div>
    </li>
  )
}

/* ------------------------------------------------------------------ */
/* The five screens                                                    */
/* ------------------------------------------------------------------ */

export type SkinId = "telegram" | "discord" | "slack" | "whatsapp" | "lark"

export function ChatScreen({
  app,
  lines,
  typing,
  fresh,
  className,
}: {
  app: SkinId
  lines: ChatLine[]
  typing: boolean
  fresh: boolean
  className?: string
}) {
  const list = (children: React.ReactNode, cls = "") => (
    <ol className={cn("flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-hidden pt-3 pb-2", cls)}>{children}</ol>
  )

  if (app === "telegram") {
    return (
      <TelegramWindow
        className={className}
        title="Atlas"
        subtitle="bot"
        typing={typing ? "typing…" : null}
        avatar={<TgAvatar text="A" from="#ffcd6a" to="#ffa85c" size={40} />}
      >
        {list(
          <>
            <TgServicePill>Today</TgServicePill>
            {lines.map((l, i) => (
              <TgBubble key={i} line={l} fresh={fresh} />
            ))}
          </>,
          "px-3 gap-2"
        )}
      </TelegramWindow>
    )
  }

  if (app === "whatsapp") {
    return (
      <div className={cn("flex flex-col overflow-hidden", className)} style={{ fontFamily: SYSTEM_FONT }}>
        <div className="flex h-[60px] shrink-0 items-center gap-2 bg-[#008069] pr-3 pl-1.5 text-white">
          <ArrowLeft aria-hidden="true" className="size-[22px] shrink-0" />
          <TgAvatar text="CB" from="#5fb39a" to="#2f8a70" size={38} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16.5px] leading-tight font-medium">Corner Bikes</p>
            <p className="truncate text-[13px] leading-tight text-white/85">{typing ? "typing…" : "online"}</p>
          </div>
          <Video aria-hidden="true" className="size-[22px] shrink-0" />
          <Phone aria-hidden="true" className="ml-3 size-[20px] shrink-0" />
          <MoreVertical aria-hidden="true" className="ml-2 size-[21px] shrink-0" />
        </div>
        <div className="relative isolate flex min-h-0 flex-1 flex-col bg-[#efeae2]">
          <Doodles stroke="rgba(84,101,111,0.08)" />
          {list(
            <>
              <li className="mb-1 flex justify-center">
                <span className="rounded-[7.5px] bg-white px-3 py-[5px] text-[12.5px] leading-none text-[#54656f] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">Today</span>
              </li>
              {lines.map((l, i) => (
                <WaBubble key={i} line={l} fresh={fresh} />
              ))}
            </>,
            "gap-2"
          )}
          <div aria-hidden="true" className="flex shrink-0 items-end gap-1.5 px-1.5 pt-1 pb-2">
            <span className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-[24px] bg-white px-3.5 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
              <Smile className="size-[22px] shrink-0 text-[#54656f]" />
              <span className="flex-1 truncate text-[15px] text-[#54656f]">Message</span>
              <Paperclip className="size-[21px] shrink-0 -rotate-45 text-[#54656f]" />
              <Camera className="size-[21px] shrink-0 text-[#54656f]" />
            </span>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#00a884]">
              <Mic className="size-[22px] text-white" />
            </span>
          </div>
        </div>
      </div>
    )
  }

  if (app === "discord") {
    return (
      <div className={cn("flex flex-col overflow-hidden bg-[#313338]", className)} style={{ fontFamily: DISCORD_FONT }}>
        <div className="flex h-12 shrink-0 items-center gap-2 border-b border-[#1f2023] px-4">
          <Hash aria-hidden="true" className="size-[22px] shrink-0 text-[#80848e]" />
          <span className="shrink-0 text-[16px] font-semibold text-[#f2f3f5]">help</span>
          <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-[#3f4147] max-sm:hidden" />
          <span className="min-w-0 flex-1 truncate text-[14px] text-[#b5bac1] max-sm:hidden">Questions about the API</span>
          <span className="flex-1 sm:hidden" />
          <span aria-hidden="true" className="flex shrink-0 items-center gap-4 text-[#b5bac1]">
            <Bell className="size-5 max-sm:hidden" />
            <Pin className="size-5 max-sm:hidden" />
            <Users className="size-5" />
          </span>
        </div>
        {list(
          <>
            <li aria-hidden="true" className="mx-4 my-2 flex items-center gap-2">
              <span className="h-px flex-1 bg-[#3f4147]" />
              <span className="text-[12px] font-semibold text-[#949ba4]">November 27, 2026</span>
              <span className="h-px flex-1 bg-[#3f4147]" />
            </li>
            {lines.map((l, i) => (
              <DiscordRow key={i} line={l} fresh={fresh} />
            ))}
          </>,
          "gap-3"
        )}
        <div aria-hidden="true" className="shrink-0 px-4 pb-1">
          <span className="flex h-11 items-center gap-3 rounded-[8px] bg-[#383a40] px-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#b5bac1]">
              <Plus className="size-4 text-[#383a40]" strokeWidth={3} />
            </span>
            <span className="min-w-0 flex-1 truncate text-[15px] text-[#a3a8b0]">Message #help</span>
            <Gift className="size-[21px] shrink-0 text-[#b5bac1] max-sm:hidden" />
            <Sticker className="size-[21px] shrink-0 text-[#b5bac1]" />
            <Smile className="size-[21px] shrink-0 text-[#b5bac1]" />
          </span>
          <p className="h-6 pt-0.5 text-[12px] leading-5 text-[#dbdee1]">
            {typing && (
              <>
                <span className="cl-typing mr-1.5 inline-flex gap-[3px] align-middle">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-[5px] rounded-full bg-[#dbdee1]" />
                  ))}
                </span>
                <b>Atlas</b> is typing...
              </>
            )}
          </p>
        </div>
      </div>
    )
  }

  if (app === "slack") {
    return (
      <div className={cn("flex flex-col overflow-hidden bg-white", className)} style={{ fontFamily: SLACK_FONT }}>
        <div className="flex h-[49px] shrink-0 items-center gap-2 border-b border-[rgba(29,28,29,0.13)] px-5">
          <span className="flex min-w-0 items-center gap-0.5 text-[18px] font-bold text-[#1d1c1d]">
            <Hash aria-hidden="true" className="size-[18px] shrink-0" strokeWidth={2.6} />
            <span className="truncate">eng-standup</span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
          </span>
          <span className="flex-1" />
          <span aria-hidden="true" className="flex items-center gap-1 rounded-[6px] border border-[rgba(29,28,29,0.13)] py-0.5 pr-2 pl-0.5 text-[13px] font-bold text-[#616061]">
            <span className="flex -space-x-1">
              {["#e8912d", "#2bac76", "#1264a3"].map((c) => (
                <span key={c} className="size-5 rounded-[5px] border-2 border-white" style={{ background: c }} />
              ))}
            </span>
            12
          </span>
          <Headphones aria-hidden="true" className="size-[18px] text-[#616061] max-sm:hidden" />
        </div>
        {list(
          <>
            <li aria-hidden="true" className="relative my-1 flex justify-center">
              <span className="absolute inset-x-0 top-1/2 h-px bg-[rgba(29,28,29,0.13)]" />
              <span className="relative flex items-center gap-1 rounded-full border border-[rgba(29,28,29,0.13)] bg-white px-3 py-0.5 text-[13px] font-bold text-[#1d1c1d]">
                Today <ChevronDown className="size-3.5" />
              </span>
            </li>
            {lines.map((l, i) => (
              <SlackRow key={i} line={l} fresh={fresh} />
            ))}
          </>,
          "gap-0"
        )}
        <div aria-hidden="true" className="shrink-0 px-5 pb-1">
          <div className="rounded-[8px] border border-[rgba(29,28,29,0.3)]">
            <div className="flex h-9 items-center gap-3.5 rounded-t-[8px] bg-[#f8f8f8] px-3 text-[#868686]">
              <Bold className="size-[17px]" />
              <Italic className="size-[17px]" />
              <Strikethrough className="size-[17px]" />
              <span className="h-4 w-px bg-[#dddddd]" />
              <Link2 className="size-[17px]" />
              <ListOrdered className="size-[17px] max-[379px]:hidden" />
              <List className="size-[17px] max-[379px]:hidden" />
              <Code className="size-[17px] max-sm:hidden" />
            </div>
            <p className="truncate px-3 py-2 text-[15px] text-[#616061]">Message #eng-standup</p>
            <div className="flex h-9 items-center gap-3 px-2 text-[#616061]">
              <span className="grid size-6 place-items-center rounded-full bg-[#f8f8f8]">
                <Plus className="size-4" />
              </span>
              <Type className="size-[17px]" />
              <Smile className="size-[17px]" />
              <AtSign className="size-[17px]" />
              <span className="flex-1" />
              <SendHorizontal className="size-[17px] text-[#b3b3b3]" />
            </div>
          </div>
          <p className="h-5 pt-0.5 text-[12px] leading-4 text-[#616061]">{typing && <><b>Atlas</b> is typing…</>}</p>
        </div>
      </div>
    )
  }

  // Lark
  return (
    <div className={cn("flex flex-col overflow-hidden bg-white", className)} style={{ fontFamily: SYSTEM_FONT }}>
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-[#dee0e3] px-3">
        <ArrowLeft aria-hidden="true" className="size-[22px] shrink-0 text-[#1f2329]" />
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#3370ff] text-[14px] font-medium text-white">
          P
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] leading-tight font-semibold text-[#1f2329]">
            Product team <span className="font-normal text-[#646a73]">(8)</span>
          </p>
        </div>
        <Video aria-hidden="true" className="size-[21px] shrink-0 text-[#1f2329]" />
        <Users aria-hidden="true" className="ml-1.5 size-[21px] shrink-0 text-[#1f2329]" />
        <MoreVertical aria-hidden="true" className="ml-1 size-[21px] shrink-0 text-[#1f2329]" />
      </div>
      {list(
        <>
          <li aria-hidden="true" className="mb-1 text-center text-[12px] text-[#646a73]">
            Today 19:30
          </li>
          {lines.map((l, i) => (
            <LarkRow key={i} line={l} fresh={fresh} />
          ))}
          {typing && (
            <li aria-hidden="true" className="flex gap-2.5 px-4">
              <span className="w-8" />
              <span className="cl-typing inline-flex gap-1 rounded-[8px] bg-[#f2f3f5] px-3 py-3">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-1.5 rounded-full bg-[#8f959e]" />
                ))}
              </span>
            </li>
          )}
        </>,
        "gap-3"
      )}
      <div aria-hidden="true" className="shrink-0 px-3 pb-3">
        <div className="rounded-[8px] border border-[#dee0e3] px-3 pt-2 pb-1.5">
          <p className="truncate text-[14px] text-[#646a73]">Send to Product team</p>
          <div className="mt-2 flex items-center gap-3.5 text-[#646a73]">
            <Type className="size-[18px]" />
            <AtSign className="size-[18px]" />
            <Smile className="size-[18px]" />
            <ImageIcon className="size-[18px]" />
            <Plus className="size-[18px]" />
            <span className="flex-1" />
            <SendHorizontal className="size-[18px] text-[#bbbfc4]" />
          </div>
        </div>
      </div>
    </div>
  )
}
