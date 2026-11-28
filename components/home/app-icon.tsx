import { cn } from "@/lib/utils"
import { withBase } from "@/lib/path"
import { si_discord, si_whatsapp } from "@/lib/brand-paths"
import { SLACK_MARK } from "@/lib/slack-mark"

/**
 * App icons in the current macOS dock style, drawn here (no icon files are
 * copied): the continuous-corner squircle (a superellipse, n = 5), the
 * vendor's tile colour, its mark, and a Liquid-Glass-like finish (a top
 * sheen, a thin light rim, depth and a soft shadow).
 *
 * Marks:
 * - Telegram: Simple Icons (CC0); the plane is the mark's own inner subpath,
 *   in white on Telegram's blue gradient (#2AABEE → #229ED9).
 * - Discord, WhatsApp: Simple Icons (CC0), white on blurple / WhatsApp green.
 * - Slack: Slack's own logo file from slack.com, four colours on white.
 * - Lark: Lark's own mark from larksuite.com, on white.
 * - Chrome: Simple Icons' googlechrome (CC0), its four subpaths filled with
 *   Google's colours, on a light tile.
 * - Terminal: our own drawing of a terminal prompt, ">_" in white.
 */

export type AppId = "telegram" | "discord" | "slack" | "whatsapp" | "lark" | "chrome" | "terminal"

const SQUIRCLE = "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%20100%20100%27%3E%3Cpath%20d%3D%27M100.00%2050.00%20L99.96%2066.80%20L99.83%2072.14%20L99.61%2076.01%20L99.31%2079.12%20L98.92%2081.75%20L98.44%2084.05%20L97.87%2086.08%20L97.20%2087.89%20L96.44%2089.52%20L95.58%2091.00%20L94.61%2092.33%20L93.53%2093.53%20L92.33%2094.61%20L91.00%2095.58%20L89.52%2096.44%20L87.89%2097.20%20L86.08%2097.87%20L84.05%2098.44%20L81.75%2098.92%20L79.12%2099.31%20L76.01%2099.61%20L72.14%2099.83%20L66.80%2099.96%20L50.00%20100.00%20L33.20%2099.96%20L27.86%2099.83%20L23.99%2099.61%20L20.88%2099.31%20L18.25%2098.92%20L15.95%2098.44%20L13.92%2097.87%20L12.11%2097.20%20L10.48%2096.44%20L9.00%2095.58%20L7.67%2094.61%20L6.47%2093.53%20L5.39%2092.33%20L4.42%2091.00%20L3.56%2089.52%20L2.80%2087.89%20L2.13%2086.08%20L1.56%2084.05%20L1.08%2081.75%20L0.69%2079.12%20L0.39%2076.01%20L0.17%2072.14%20L0.04%2066.80%20L0.00%2050.00%20L0.04%2033.20%20L0.17%2027.86%20L0.39%2023.99%20L0.69%2020.88%20L1.08%2018.25%20L1.56%2015.95%20L2.13%2013.92%20L2.80%2012.11%20L3.56%2010.48%20L4.42%209.00%20L5.39%207.67%20L6.47%206.47%20L7.67%205.39%20L9.00%204.42%20L10.48%203.56%20L12.11%202.80%20L13.92%202.13%20L15.95%201.56%20L18.25%201.08%20L20.88%200.69%20L23.99%200.39%20L27.86%200.17%20L33.20%200.04%20L50.00%200.00%20L66.80%200.04%20L72.14%200.17%20L76.01%200.39%20L79.12%200.69%20L81.75%201.08%20L84.05%201.56%20L86.08%202.13%20L87.89%202.80%20L89.52%203.56%20L91.00%204.42%20L92.33%205.39%20L93.53%206.47%20L94.61%207.67%20L95.58%209.00%20L96.44%2010.48%20L97.20%2012.11%20L97.87%2013.92%20L98.44%2015.95%20L98.92%2018.25%20L99.31%2020.88%20L99.61%2023.99%20L99.83%2027.86%20L99.96%2033.20Z%27/%3E%3C/svg%3E\")"

const TELEGRAM_PLANE =
  "M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"

const CHROME = [
  { d: "M12 0C8.21 0 4.831 1.757 2.632 4.501l3.953 6.848A5.454 5.454 0 0 1 12 6.545h10.691A12 12 0 0 0 12 0z", fill: "#EA4335" },
  { d: "M1.931 5.47A11.943 11.943 0 0 0 0 12c0 6.012 4.42 10.991 10.189 11.864l3.953-6.847a5.45 5.45 0 0 1-6.865-2.29z", fill: "#34A853" },
  { d: "M15.273 7.636a5.446 5.446 0 0 1 1.45 7.09l.002.001h-.002l-5.344 9.257c.206.01.413.016.621.016 6.627 0 12-5.373 12-12 0-1.54-.29-3.011-.818-4.364z", fill: "#FBBC04" },
  { d: "M12 16.364a4.364 4.364 0 1 1 0-8.728 4.364 4.364 0 0 1 0 8.728Z", fill: "#1A73E8" },
]

const TILE: Record<AppId, string> = {
  telegram: "linear-gradient(180deg, #37b6f3 0%, #229ed9 100%)",
  discord: "linear-gradient(180deg, #6b77f6 0%, #4f5be6 100%)",
  slack: "linear-gradient(180deg, #ffffff 0%, #eceef1 100%)",
  whatsapp: "linear-gradient(180deg, #5cf27d 0%, #1fb94a 100%)",
  lark: "linear-gradient(180deg, #ffffff 0%, #eceef1 100%)",
  chrome: "linear-gradient(180deg, #ffffff 0%, #e9ebee 100%)",
  terminal: "linear-gradient(180deg, #4b4b50 0%, #1d1d20 100%)",
}

function Mark({ app }: { app: AppId }) {
  if (app === "telegram")
    return (
      <svg viewBox="0 0 24 24" className="size-[64%] translate-x-[-3%]">
        <path fill="#fff" d={TELEGRAM_PLANE} transform="translate(-4.2 -3.6) scale(1.36)" />
      </svg>
    )
  if (app === "discord" || app === "whatsapp")
    return (
      <svg viewBox="0 0 24 24" className={app === "discord" ? "size-[58%]" : "size-[60%]"}>
        <path fill="#fff" d={app === "discord" ? si_discord : si_whatsapp} />
      </svg>
    )
  if (app === "slack")
    return (
      <svg viewBox="0 0 54 54" className="size-[56%]">
        {SLACK_MARK.map(([d, fill]) => (
          <path key={d.slice(0, 16)} d={d} fill={fill} />
        ))}
      </svg>
    )
  if (app === "chrome")
    return (
      <svg viewBox="0 0 24 24" className="size-[70%]">
        {CHROME.map((p) => (
          <path key={p.fill} d={p.d} fill={p.fill} />
        ))}
      </svg>
    )
  if (app === "terminal")
    return (
      <svg viewBox="0 0 100 100" className="size-full">
        <rect x="16" y="20" width="68" height="60" rx="9" fill="#0c0c0d" />
        <path d="M27 35 L39 43.5 L27 52" fill="none" stroke="#f5f5f7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M44 54 H60" stroke="#f5f5f7" strokeWidth="5" strokeLinecap="round" />
      </svg>
    )
  // eslint-disable-next-line @next/next/no-img-element -- Lark's own 2.5 KB mark
  return <img src={withBase("/home/v2/lark-mark.webp")} alt="" width={96} height={96} className="size-[66%]" />
}

/** A full-colour app icon; size it with a class (it is a square block). */
export function AppIcon({ app, className, flat }: { app: AppId; className?: string; flat?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn("relative block shrink-0", !flat && "[filter:drop-shadow(0_1px_1px_rgb(0_0_0/0.22))_drop-shadow(0_6px_10px_rgb(0_0_0/0.2))]", className)}
    >
      <span
        className="absolute inset-0 grid place-items-center overflow-hidden"
        style={{ background: TILE[app], maskImage: SQUIRCLE, WebkitMaskImage: SQUIRCLE, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
      >
        <Mark app={app} />
        {/* Liquid-Glass-like finish: a soft top sheen and a thin light rim. */}
        <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(255_255_255/0.34)_0%,rgb(255_255_255/0.07)_42%,rgb(255_255_255/0)_58%)]" />
        <span className="pointer-events-none absolute inset-0 shadow-[inset_0_1.5px_0_rgb(255_255_255/0.6),inset_0_0_0_1px_rgb(255_255_255/0.18),inset_0_-3px_8px_rgb(0_0_0/0.12)]" />
      </span>
    </span>
  )
}
