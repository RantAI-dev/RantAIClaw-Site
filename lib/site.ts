/**
 * Facts and links the landing page uses, in one place.
 *
 * Every number and count here is traced to the product repository
 * (RantAI-dev/RantAIClaw at b0f23e5, v0.37.0-alpha). The source of each one
 * is written next to it, so a reviewer can check it and a release can update it.
 */

export const REPO = "https://github.com/RantAI-dev/RantAIClaw"
export const RELEASES = `${REPO}/releases/latest`
export const CONTACT_EMAIL = "contacts@rantai.dev"

export const LINKS = {
  docs: "/docs/",
  install: "/docs/getting-started/install/",
  repo: REPO,
  releases: RELEASES,
  license: `${REPO}/blob/main/LICENSE`,
  footprint: `${REPO}/blob/main/docs/pillars/8-install-release.md`,
  channels: `${REPO}/blob/main/docs/reference/channels.md`,
  providers: `${REPO}/blob/main/docs/reference/providers.md`,
  providersDocs: "/docs/reference/providers/",
  kbDocs: "/docs/knowledge-base/",
  clawhub: "https://clawhub.ai",
  rantai: "https://rantai.dev",
  email: `mailto:${CONTACT_EMAIL}`,
} as const

/** rantai-page `src/lib/config.ts` → siteConfig.links. */
export const SOCIAL_LINKS = [
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/rantai-dev/home/" },
  { id: "github", label: "GitHub", href: "https://github.com/RantAI-dev" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/rantaidev" },
  { id: "youtube", label: "YouTube", href: "https://www.youtube.com/@RantAI-dev" },
] as const
export type SocialId = (typeof SOCIAL_LINKS)[number]["id"]

export const RANTAI_PRODUCTS = [
  { id: "agents", label: "RantAI Agents", href: "https://agents.rantai.dev/", logo: "/logo/agents-light.svg", ratio: 130 / 100 },
  { id: "claw", label: "RantAI Claw", href: null, logo: "/logo/claw-light.svg", ratio: 106 / 100 },
  { id: "llmops", label: "RantAI LLMOps", href: "https://llmops.rantai.dev/", logo: "/logo/llmops-light.svg", ratio: 1 },
  { id: "lakehouse", label: "RantAI Lakehouse", href: "https://lakehouse.rantai.dev/", logo: "/logo/lakehouse-light.svg", ratio: 196 / 167 },
] as const

/** Top bar anchors, in page order. `spy` = the sections that light the item. */
export const NAV_ANCHORS = [
  { label: "Channels", href: "#channels", spy: ["channels"] },
  { label: "Product", href: "#product", spy: ["product", "light", "models"] },
  { label: "Install", href: "#install", spy: ["install", "faq"] },
] as const

/**
 * Install commands. README "Install" and scripts/: bootstrap.sh (Linux, macOS)
 * and install.ps1 (Windows) detect the arch, verify SHA-256, amend PATH and
 * finish in the setup wizard.
 */
export const INSTALL = {
  unix: "curl -fsSL https://raw.githubusercontent.com/RantAI-dev/RantAIClaw/main/scripts/bootstrap.sh | bash",
  windows:
    "iwr https://raw.githubusercontent.com/RantAI-dev/RantAIClaw/main/scripts/install.ps1 -UseBasicParsing | iex",
} as const

/**
 * Channels. README "Channels" + docs/reference/channels.md §0 (catalog):
 * six are supported in this release; eleven more ship "under development".
 */
export const SUPPORTED_CHANNELS = [
  "Telegram",
  "Discord",
  "Slack",
  "WhatsApp Cloud",
  "WhatsApp Web",
  "Lark / Feishu",
] as const
export const DEV_CHANNELS = [
  "Mattermost",
  "DingTalk",
  "Signal",
  "Email",
  "IRC",
  "QQ",
  "Linq",
  "Nextcloud Talk",
  "iMessage",
  "Webhook",
  "Matrix",
] as const

/**
 * Footprint, docs/pillars/8-install-release.md, "How the footprint numbers
 * were measured": the shipped v0.30.0-alpha binaries, measured 2026-09-07/08.
 * The README says these predate the current release and asks readers to
 * measure their own configuration, so the page shows the date and version.
 */
export const FOOTPRINT = {
  version: "v0.30.0-alpha",
  measured: "Sep 2026",
  idleRssMiB: { tui: 27.4, gateway: 26.7, daemon: 30.3 },
  coldStartMs: 10, // "< 10 ms" for --version, below the timer's resolution
  targets: [
    { target: "macOS, Apple silicon", triple: "aarch64-apple-darwin", mib: 20.48 },
    { target: "Linux, ARMv7", triple: "armv7-unknown-linux-gnueabihf", mib: 25.62 },
    { target: "Linux, ARM64", triple: "aarch64-unknown-linux-gnu", mib: 26.99 },
    { target: "Windows, x64", triple: "x86_64-pc-windows-msvc", mib: 28.07 },
    { target: "macOS, Intel", triple: "x86_64-apple-darwin", mib: 28.72 },
    { target: "Linux, x64", triple: "x86_64-unknown-linux-gnu", mib: 34.48 },
  ],
} as const

/** docs/reference/providers.md "Provider Catalog" (verified 2026-11-06): 32 rows. */
export const PROVIDER_COUNT = 32
