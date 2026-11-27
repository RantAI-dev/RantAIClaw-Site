import { Bot, CalendarClock, Hash, MessageCircle, Phone, Search, Video } from "lucide-react"

import { cn } from "@/lib/utils"
import { BrandGlyph } from "@/components/home/shared"
import type { Line, Skin } from "@/components/home/channel-skins"

/** The app icon of a chat app: its colour, with its mark or a neutral glyph. */
export function ChannelTile({ skin, className }: { skin: Pick<Skin, "id" | "brand" | "glyph">; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid shrink-0 place-items-center rounded-[28%] text-white", className)}
      style={{ background: skin.brand }}
    >
      {skin.glyph ? (
        <BrandGlyph path={skin.glyph} className="size-[56%]" />
      ) : skin.id === "slack" ? (
        <Hash className="size-[56%]" strokeWidth={2.6} />
      ) : (
        <MessageCircle className="size-[56%]" strokeWidth={2.4} />
      )}
    </span>
  )
}

function Avatar({ line, skin }: { line: Line; skin: Skin }) {
  const agent = line.from === "agent"
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 shrink-0 place-items-center text-[13px] font-semibold text-white",
        skin.id === "slack" ? "rounded-lg" : "rounded-full"
      )}
      style={{ background: agent ? "#c2410c" : skin.id === "discord" ? "#3ba55c" : "#7b6cd9" }}
    >
      {agent ? <Bot className="size-[18px]" /> : line.name.slice(0, 1).toUpperCase()}
    </span>
  )
}

function Rich({ line, skin }: { line: Line; skin: Skin }) {
  return (
    <>
      {line.list && (
        <ul className="mt-1 space-y-0.5">
          {line.list.map((item) => (
            <li key={item} className="flex gap-2">
              <span aria-hidden="true" style={{ color: skin.colors.meta }}>
                •
              </span>
              {item}
            </li>
          ))}
        </ul>
      )}
      {line.note && (
        <span
          className="mt-1.5 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px]"
          style={{ background: "rgb(255 255 255 / 0.06)", color: skin.colors.meta }}
        >
          {line.note.startsWith("Scheduled") && <CalendarClock aria-hidden="true" className="size-3.5" />}
          {line.note}
        </span>
      )}
    </>
  )
}

function Message({ line, skin, animate }: { line: Line; skin: Skin; animate: boolean }) {
  const agent = line.from === "agent"
  if (skin.layout === "rows") {
    return (
      <li className={cn("flex gap-3", animate && "cl-msg-in")}>
        <Avatar line={line} skin={skin} />
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[14px] font-semibold" style={{ color: agent ? "#ffb48a" : "#f2f3f5" }}>
              {line.name}
            </span>
            {agent && (
              <span
                className="rounded px-1 py-px text-[10px] font-semibold tracking-wide text-white"
                style={{ background: skin.id === "discord" ? "#5865F2" : "rgb(255 255 255 / 0.14)" }}
              >
                APP
              </span>
            )}
            <span className="text-[11px]" style={{ color: skin.colors.meta }}>
              {line.time}
            </span>
          </p>
          <div className="text-[14px] leading-snug" style={{ color: skin.colors.text }}>
            <p className={cn(skin.id === "slack" && line.list && "font-semibold")}>{line.text}</p>
            <Rich line={line} skin={skin} />
          </div>
        </div>
      </li>
    )
  }
  return (
    <li className={cn("flex", agent ? "justify-start" : "justify-end", animate && "cl-msg-in")}>
      <div
        className={cn(
          "max-w-[82%] rounded-2xl px-3 pt-2 pb-1.5 text-[14px] leading-snug",
          agent ? "rounded-bl-md" : "rounded-br-md"
        )}
        style={{ background: agent ? skin.colors.inBubble : skin.colors.outBubble, color: skin.colors.text }}
      >
        {agent && skin.id === "lark" && (
          <p className="mb-0.5 text-[12px] font-medium" style={{ color: skin.colors.accent }}>
            {line.name}
          </p>
        )}
        <p>{line.text}</p>
        <Rich line={line} skin={skin} />
        <p className="mt-0.5 text-right text-[11px] leading-none" style={{ color: skin.colors.meta }}>
          {line.time}
          {!agent && skin.id !== "lark" && (
            <span aria-hidden="true" className="ml-1" style={{ color: skin.colors.accent }}>
              ✓✓
            </span>
          )}
        </p>
      </div>
    </li>
  )
}

/**
 * A chat window in one app's look. `shown` is how many lines are on screen
 * (the hero plays them in); `typing` adds the agent's typing dots.
 */
export function ChatCard({
  skin,
  shown,
  typing,
  animate,
  className,
}: {
  skin: Skin
  shown: number
  typing: boolean
  animate: boolean
  className?: string
}) {
  const c = skin.colors
  return (
    <div
      className={cn("flex flex-col overflow-hidden rounded-[22px] shadow-[0_30px_80px_-30px_rgb(40_10_0/0.6)]", className)}
      style={{ background: c.bg }}
    >
      <div className="flex h-14 shrink-0 items-center gap-3 px-4" style={{ background: c.header }}>
        {skin.layout === "bubbles" ? (
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-full text-white"
            style={{ background: skin.id === "whatsapp" ? "#2a7d5f" : skin.id === "lark" ? "#3370FF" : "#c2410c" }}
          >
            {skin.id === "telegram" ? <Bot className="size-[18px]" /> : <span className="text-[13px] font-semibold">{skin.title.slice(0, 1)}</span>}
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold" style={{ color: c.headerFg }}>
            {skin.title}
          </p>
          <p className="truncate text-[12px]" style={{ color: c.sub }}>
            {skin.subtitle}
          </p>
        </div>
        <div aria-hidden="true" className="flex items-center gap-3" style={{ color: c.sub }}>
          {skin.layout === "bubbles" ? (
            <>
              <Video className="size-[18px]" />
              <Phone className="size-[17px]" />
            </>
          ) : (
            <Search className="size-[17px]" />
          )}
        </div>
      </div>
      <ol className="flex min-h-0 flex-1 flex-col justify-end gap-3 px-4 pt-4 pb-4" aria-label={`Conversation in ${skin.name}`}>
        <li aria-hidden="true" className="mb-auto flex items-center justify-center gap-3 pt-1">
          {skin.layout === "rows" && <span className="h-px flex-1" style={{ background: "rgb(255 255 255 / 0.08)" }} />}
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
            style={{ background: skin.layout === "bubbles" ? "rgb(255 255 255 / 0.07)" : "transparent", color: skin.colors.meta }}
          >
            Today
          </span>
          {skin.layout === "rows" && <span className="h-px flex-1" style={{ background: "rgb(255 255 255 / 0.08)" }} />}
        </li>
        {skin.lines.slice(0, shown).map((line, i) => (
          <Message key={`${skin.id}-${i}`} line={line} skin={skin} animate={animate} />
        ))}
        {typing && (
          <li aria-hidden="true" className={cn("flex", skin.layout === "rows" ? "gap-3 pl-12" : "")}>
            <span
              className="cl-typing inline-flex gap-1 rounded-2xl px-3 py-3"
              style={{ background: skin.layout === "bubbles" ? c.inBubble : "transparent" }}
            >
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 rounded-full" style={{ background: c.meta }} />
              ))}
            </span>
          </li>
        )}
      </ol>
      <div className="flex shrink-0 items-center gap-2 px-3 pb-3" aria-hidden="true">
        <span
          className="flex h-10 flex-1 items-center rounded-full px-4 text-[13px]"
          style={{ background: skin.layout === "bubbles" ? c.header : "rgb(255 255 255 / 0.06)", color: c.sub }}
        >
          {skin.layout === "rows" ? `Message ${skin.title}` : "Message"}
          <span className="ml-auto text-[11px]">Illustration</span>
        </span>
      </div>
    </div>
  )
}
