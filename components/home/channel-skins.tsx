import type { ChatLine, SkinId } from "@/components/home/chat-skins"

/**
 * The hero's chat apps: five of the six channels supported in this release
 * (README "Channels"; WhatsApp stands for both WhatsApp Cloud and Web). Each
 * conversation shows one thing the agent does there. The people and the
 * shop are made up; the agent is Atlas, the persona in the real console.
 * Discord's answer cites its source the way the knowledge base asks models
 * to: `[Document Title — Section]` (src/kb/retrieve/format.rs).
 */

export type HeroSkin = { id: SkinId; name: string; lines: ChatLine[] }

export const SKINS: HeroSkin[] = [
  {
    id: "telegram",
    name: "Telegram",
    lines: [
      { side: "out", body: "Remind me to call the vet at 9 tomorrow", time: "18:41" },
      { side: "in", body: "Done. I'll message you here at 09:00 tomorrow.", time: "18:41" },
    ],
  },
  {
    id: "discord",
    name: "Discord",
    lines: [
      { side: "in", name: "nadia", nameColor: "#f2f3f5", avatar: { text: "N", from: "#3ba55c", to: "#3ba55c" }, body: "how do I rotate my API key?", time: "Today at 18:52" },
      {
        side: "in",
        name: "Atlas",
        nameColor: "var(--color-accent-on-dark)",
        bot: true,
        avatar: { text: "A", from: "var(--color-link)", to: "var(--color-link)" },
        body: (
          <>
            Settings → API keys → Rotate. The old key stops working right away.{" "}
            <span className="text-[#949ba4]">[Help Center — API keys]</span>
          </>
        ),
        time: "Today at 18:52",
      },
    ],
  },
  {
    id: "slack",
    name: "Slack",
    lines: [
      {
        side: "in",
        name: "Rina",
        avatar: { text: "R", from: "#2bac76", to: "#2bac76" },
        body: (
          <>
            <span className="rounded-[3px] bg-[rgba(29,155,209,0.18)] px-0.5 text-[#1d9bd1]">@Atlas</span> what merged yesterday?
          </>
        ),
        time: "19:05",
      },
      {
        side: "in",
        name: "Atlas",
        bot: true,
        avatar: { text: "A", from: "var(--color-link)", to: "var(--color-link)" },
        body: (
          <>
            <b>3 pull requests merged</b>
            <ul className="my-0.5 list-disc pl-6">
              <li>Fix the login redirect</li>
              <li>Faster CSV export</li>
              <li>Docs: rate limits</li>
            </ul>
            1 is waiting on review.
          </>
        ),
        time: "19:05",
      },
    ],
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    lines: [
      { side: "out", body: "Hi! Are you open on Sunday?", time: "19:18" },
      { side: "in", body: "Yes, 10:00 to 16:00. Want me to set the blue gravel bike aside for you?", time: "19:18" },
    ],
  },
  {
    id: "lark",
    name: "Lark",
    lines: [
      { side: "in", name: "Mei", avatar: { text: "M", from: "#7f3bf5", to: "#7f3bf5" }, body: "What did we decide in Monday's meeting?", time: "19:30" },
      {
        side: "in",
        name: "Atlas",
        bot: true,
        avatar: { text: "A", from: "var(--color-avatar-from)", to: "var(--color-link)" },
        body: "Ship v2 on the 14th. Rina owns the release notes.",
        time: "19:30",
      },
    ],
  },
]
