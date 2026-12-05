import type { Metadata, Viewport } from "next"
import { Geist, JetBrains_Mono } from "next/font/google"

import "./landing.css"
import { TopBar } from "@/components/home/top-bar"
import { SiteFooter } from "@/components/home/site-footer"
import { SmoothScroll } from "@/components/home/smooth-scroll"
import { PaletteSwitch } from "@/components/home/palette-switch"
import { PALETTE_BOOT_SCRIPT, PALETTE_THEME_COLOR, PREVIEW_PALETTE_SWITCH } from "@/lib/preview"

// Geist, as on rantai.dev, so the family reads as one.
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
})

// Terminals and code only, so it is not preloaded ahead of the hero's text.
const jbMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-jbmono",
  display: "swap",
  preload: false,
})

const title = "RantAI Claw: lightweight AI agents for your chats"
const description =
  "An open-source Rust runtime for AI agents. One small binary on your laptop or server; your agent answers in Telegram, Discord, Slack, WhatsApp and Lark."

export const metadata: Metadata = {
  metadataBase: new URL("https://claw.rantai.dev"),
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "RantAI Claw", title, description },
  twitter: { card: "summary", title, description },
}

export const viewport: Viewport = {
  themeColor: PREVIEW_PALETTE_SWITCH ? PALETTE_THEME_COLOR.clay : "#f7f7f4",
}

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${geist.variable} ${jbMono.variable} min-h-dvh bg-page font-sans text-fg`}>
      {/* PREVIEW_PALETTE_SWITCH: pick the palette before the first paint. */}
      {PREVIEW_PALETTE_SWITCH && <script dangerouslySetInnerHTML={{ __html: PALETTE_BOOT_SCRIPT }} />}
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-fg px-4 py-2 text-sm font-medium text-page transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <TopBar />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
      {PREVIEW_PALETTE_SWITCH && <PaletteSwitch />}
    </div>
  )
}
