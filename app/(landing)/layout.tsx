import type { Metadata, Viewport } from "next"
import { JetBrains_Mono, Space_Grotesk } from "next/font/google"

import "./landing.css"
import { TopBar } from "@/components/home/top-bar"
import { SiteFooter } from "@/components/home/site-footer"

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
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
  themeColor: "#100b09",
}

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${grotesk.variable} ${jbMono.variable} min-h-dvh bg-night font-sans text-cream`}>
      {/* Lets CSS hide pieces that animate in, only when a script will reveal them. */}
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-cream px-4 py-2 text-sm font-medium text-night transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <TopBar />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
