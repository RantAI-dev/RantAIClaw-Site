import { cn } from "@/lib/utils"
import { withBase } from "@/lib/path"
import { si_discord, si_telegram, si_whatsapp } from "@/lib/brand-paths"
import { SLACK_MARK } from "@/lib/slack-mark"

/**
 * Real app icons for the chat apps, each in its own colours on its own tile:
 * - Telegram: Simple Icons (CC0) mark, the blue disc with the white plane;
 * - Discord: Simple Icons Clyde in white on blurple #5865F2;
 * - WhatsApp: Simple Icons mark in white on WhatsApp green #25D366;
 * - Slack: Slack's own logo file from slack.com, four colours on white;
 * - Lark: Lark's own mark from larksuite.com (its favicon PNG), on white.
 * Never dimmed: a selected state is shown by the caller with a ring or lift.
 */

export type AppId = "telegram" | "discord" | "slack" | "whatsapp" | "lark"

export function AppIcon({ app, className }: { app: AppId; className?: string }) {
  const tile = "inline-grid shrink-0 place-items-center overflow-hidden rounded-[24%]"
  if (app === "telegram") {
    // The mark is a disc with a plane cut out; a white disc underneath fills the
    // plane, and the tile shares the disc's blue, so it reads as Telegram's tile.
    return (
      <span aria-hidden="true" className={cn(tile, "bg-[#26A5E4]", className)}>
        <svg viewBox="0 0 24 24" className="size-full">
          <circle cx="12" cy="12" r="8.5" fill="#fff" />
          <path fill="#26A5E4" d={si_telegram} />
        </svg>
      </span>
    )
  }
  if (app === "discord" || app === "whatsapp") {
    return (
      <span aria-hidden="true" className={cn(tile, app === "discord" ? "bg-[#5865F2]" : "bg-[#25D366]", className)}>
        <svg viewBox="0 0 24 24" className={app === "discord" ? "size-[62%]" : "size-[64%]"}>
          <path fill="#fff" d={app === "discord" ? si_discord : si_whatsapp} />
        </svg>
      </span>
    )
  }
  if (app === "slack") {
    return (
      <span aria-hidden="true" className={cn(tile, "bg-white", className)}>
        <svg viewBox="0 0 54 54" className="size-[62%]">
          {SLACK_MARK.map(([d, fill]) => (
            <path key={d.slice(0, 16)} d={d} fill={fill} />
          ))}
        </svg>
      </span>
    )
  }
  return (
    <span aria-hidden="true" className={cn(tile, "bg-white", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a 2.5 KB static mark */}
      <img src={withBase("/home/v2/lark-mark.webp")} alt="" width={96} height={96} className="size-[72%]" />
    </span>
  )
}
