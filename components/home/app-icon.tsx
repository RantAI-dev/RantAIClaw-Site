import { cn } from "@/lib/utils"
import { withBase } from "@/lib/path"

/**
 * App icons. Telegram, Discord, Slack, WhatsApp, Lark and Chrome are the
 * vendors' own published macOS app icons (image files in public/home/apps,
 * sources in SOURCES.md), shown as they appear in the dock, shadow included.
 * Terminal is the only icon drawn here (Apple's artwork is not published).
 */

export type AppId = "telegram" | "discord" | "slack" | "whatsapp" | "lark" | "chrome" | "terminal"

const SQUIRCLE = "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%20100%20100%27%3E%3Cpath%20d%3D%27M100.00%2050.00%20L99.96%2066.80%20L99.83%2072.14%20L99.61%2076.01%20L99.31%2079.12%20L98.92%2081.75%20L98.44%2084.05%20L97.87%2086.08%20L97.20%2087.89%20L96.44%2089.52%20L95.58%2091.00%20L94.61%2092.33%20L93.53%2093.53%20L92.33%2094.61%20L91.00%2095.58%20L89.52%2096.44%20L87.89%2097.20%20L86.08%2097.87%20L84.05%2098.44%20L81.75%2098.92%20L79.12%2099.31%20L76.01%2099.61%20L72.14%2099.83%20L66.80%2099.96%20L50.00%20100.00%20L33.20%2099.96%20L27.86%2099.83%20L23.99%2099.61%20L20.88%2099.31%20L18.25%2098.92%20L15.95%2098.44%20L13.92%2097.87%20L12.11%2097.20%20L10.48%2096.44%20L9.00%2095.58%20L7.67%2094.61%20L6.47%2093.53%20L5.39%2092.33%20L4.42%2091.00%20L3.56%2089.52%20L2.80%2087.89%20L2.13%2086.08%20L1.56%2084.05%20L1.08%2081.75%20L0.69%2079.12%20L0.39%2076.01%20L0.17%2072.14%20L0.04%2066.80%20L0.00%2050.00%20L0.04%2033.20%20L0.17%2027.86%20L0.39%2023.99%20L0.69%2020.88%20L1.08%2018.25%20L1.56%2015.95%20L2.13%2013.92%20L2.80%2012.11%20L3.56%2010.48%20L4.42%209.00%20L5.39%207.67%20L6.47%206.47%20L7.67%205.39%20L9.00%204.42%20L10.48%203.56%20L12.11%202.80%20L13.92%202.13%20L15.95%201.56%20L18.25%201.08%20L20.88%200.69%20L23.99%200.39%20L27.86%200.17%20L33.20%200.04%20L50.00%200.00%20L66.80%200.04%20L72.14%200.17%20L76.01%200.39%20L79.12%200.69%20L81.75%201.08%20L84.05%201.56%20L86.08%202.13%20L87.89%202.80%20L89.52%203.56%20L91.00%204.42%20L92.33%205.39%20L93.53%206.47%20L94.61%207.67%20L95.58%209.00%20L96.44%2010.48%20L97.20%2012.11%20L97.87%2013.92%20L98.44%2015.95%20L98.92%2018.25%20L99.31%2020.88%20L99.61%2023.99%20L99.83%2027.86%20L99.96%2033.20Z%27/%3E%3C/svg%3E\")"

function Terminal() {
  return (
    <span
      className="absolute inset-0 grid place-items-center overflow-hidden"
      style={{ background: "linear-gradient(180deg, #4b4b50 0%, #1d1d20 100%)", maskImage: SQUIRCLE, WebkitMaskImage: SQUIRCLE, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
    >
      <svg viewBox="0 0 100 100" className="size-full">
        <rect x="16" y="20" width="68" height="60" rx="9" fill="#0c0c0d" />
        <path d="M27 35 L39 43.5 L27 52" fill="none" stroke="#f5f5f7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M44 54 H60" stroke="#f5f5f7" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(255_255_255/0.34)_0%,rgb(255_255_255/0.07)_42%,rgb(255_255_255/0)_58%)]" />
      <span className="pointer-events-none absolute inset-0 shadow-[inset_0_1.5px_0_rgb(255_255_255/0.6),inset_0_0_0_1px_rgb(255_255_255/0.18),inset_0_-3px_8px_rgb(0_0_0/0.12)]" />
    </span>
  )
}

/** A full-colour app icon; size it with a class (it is a square block). */
export function AppIcon({ app, className, flat }: { app: AppId; className?: string; flat?: boolean }) {
  if (app === "terminal")
    return (
      <span
        aria-hidden="true"
        className={cn("relative block shrink-0", !flat && "[filter:drop-shadow(0_1px_1px_rgb(0_0_0/0.22))_drop-shadow(0_6px_10px_rgb(0_0_0/0.2))]", className)}
      >
        <Terminal />
      </span>
    )
  // The artwork is a 160 px canvas whose icon body is 80% of it (macOS icon
  // grid, with the shadow in the margin), so it is scaled up to make the body
  // fill the box and let the shadow spill outside, like the real dock.
  return (
    <span aria-hidden="true" className={cn("relative block shrink-0", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed 160 px static asset */}
      <img
        src={withBase(`/home/apps/${app}.webp`)}
        alt=""
        aria-hidden="true"
        width={160}
        height={160}
        draggable={false}
        className="pointer-events-none absolute -inset-[12.5%] h-[125%] w-[125%] max-w-none select-none"
      />
    </span>
  )
}
