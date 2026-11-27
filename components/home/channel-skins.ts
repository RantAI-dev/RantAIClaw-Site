import { si_discord, si_telegram, si_whatsapp } from "@/lib/brand-paths"

/**
 * The hero's chat apps: five of the six channels supported in this release
 * (README "Channels"; WhatsApp stands for both WhatsApp Cloud and Web).
 * Each one is drawn in that app's own dark look, with a conversation that
 * shows one thing the agent does there. The people and the shop are made
 * up; the agent is called Atlas, the persona in the real Web UI screenshot.
 *
 * `glyph` is a Simple Icons path, or null for a brand Simple Icons does not
 * carry (Slack, Lark): those get a neutral lucide glyph in the component.
 */

export type Line = {
  from: "user" | "agent"
  name: string
  text: string
  /** Optional rich bits under the text. */
  list?: string[]
  note?: string
  time: string
}

export type Skin = {
  id: "telegram" | "discord" | "slack" | "whatsapp" | "lark"
  name: string
  brand: string // the app-icon colour behind the glyph
  glyph: string | null
  layout: "bubbles" | "rows"
  title: string
  subtitle: string
  colors: {
    bg: string
    header: string
    headerFg: string
    sub: string
    inBubble: string
    outBubble: string
    text: string
    meta: string
    accent: string
  }
  lines: Line[]
}

export const SKINS: Skin[] = [
  {
    id: "telegram",
    name: "Telegram",
    brand: "#26A5E4",
    glyph: si_telegram,
    layout: "bubbles",
    title: "Atlas",
    subtitle: "bot",
    colors: {
      bg: "#0e1621",
      header: "#17212b",
      headerFg: "#f5f5f5",
      sub: "#6d8299",
      inBubble: "#182533",
      outBubble: "#2b5278",
      text: "#f1f4f7",
      meta: "#7d99b5",
      accent: "#64b5ef",
    },
    lines: [
      { from: "user", name: "You", text: "Remind me to call the vet at 9 tomorrow", time: "18:41" },
      {
        from: "agent",
        name: "Atlas",
        text: "Done. I'll message you here at 09:00 tomorrow.",
        note: "Scheduled · tomorrow 09:00",
        time: "18:41",
      },
    ],
  },
  {
    id: "discord",
    name: "Discord",
    brand: "#5865F2",
    glyph: si_discord,
    layout: "rows",
    title: "# help",
    subtitle: "Community server",
    colors: {
      bg: "#313338",
      header: "#2b2d31",
      headerFg: "#f2f3f5",
      sub: "#949ba4",
      inBubble: "transparent",
      outBubble: "transparent",
      text: "#dbdee1",
      meta: "#949ba4",
      accent: "#5865F2",
    },
    lines: [
      { from: "user", name: "nadia", text: "how do I rotate my API key?", time: "Today at 18:52" },
      {
        from: "agent",
        name: "Atlas",
        text: "Settings → API keys → Rotate. The old key stops working right away.",
        note: "From help-center.md",
        time: "Today at 18:52",
      },
    ],
  },
  {
    id: "slack",
    name: "Slack",
    brand: "#4A154B",
    glyph: null,
    layout: "rows",
    title: "# eng-standup",
    subtitle: "12 members",
    colors: {
      bg: "#1a1d21",
      header: "#1a1d21",
      headerFg: "#d1d2d3",
      sub: "#9a9b9e",
      inBubble: "transparent",
      outBubble: "transparent",
      text: "#d1d2d3",
      meta: "#9a9b9e",
      accent: "#1d9bd1",
    },
    lines: [
      { from: "user", name: "you", text: "@Atlas what merged yesterday?", time: "19:05" },
      {
        from: "agent",
        name: "Atlas",
        text: "3 pull requests merged:",
        list: ["Fix the login redirect", "Faster CSV export", "Docs: rate limits"],
        note: "1 is waiting on review",
        time: "19:05",
      },
    ],
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    brand: "#25D366",
    glyph: si_whatsapp,
    layout: "bubbles",
    title: "Corner Bikes",
    subtitle: "online",
    colors: {
      bg: "#0b141a",
      header: "#202c33",
      headerFg: "#e9edef",
      sub: "#8696a0",
      inBubble: "#202c33",
      outBubble: "#005c4b",
      text: "#e9edef",
      meta: "#8fa3ad",
      accent: "#53bdeb",
    },
    lines: [
      { from: "user", name: "Arif", text: "Hi! Are you open on Sunday?", time: "19:18" },
      {
        from: "agent",
        name: "Atlas",
        text: "Yes, 10:00 to 16:00. Want me to set the blue gravel bike aside for you?",
        time: "19:18",
      },
    ],
  },
  {
    id: "lark",
    name: "Lark",
    brand: "#3370FF",
    glyph: null,
    layout: "bubbles",
    title: "Product team",
    subtitle: "8 members",
    colors: {
      bg: "#17181a",
      header: "#1f2023",
      headerFg: "#ebebeb",
      sub: "#8f959e",
      inBubble: "#2a2b2e",
      outBubble: "#1f3a73",
      text: "#ebebeb",
      meta: "#8f959e",
      accent: "#4c8dff",
    },
    lines: [
      { from: "user", name: "Mei", text: "What did we decide in Monday's meeting?", time: "19:30" },
      {
        from: "agent",
        name: "Atlas",
        text: "Ship v2 on the 14th. Rina owns the release notes.",
        note: "From meeting-notes",
        time: "19:30",
      },
    ],
  },
]
