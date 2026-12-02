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
  channels: `${REPO}/blob/main/docs/reference/channels.md`,
  providers: `${REPO}/blob/main/docs/reference/providers.md`,
  providersDocs: "/docs/reference/providers/",
  kbDocs: "/docs/knowledge-base/",
  benchmarks: "/docs/benchmarks/",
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
 * Claw next to OpenClaw and Hermes Agent, measured 2026-11-28 on one Linux VM
 * with one harness: medians of 5 runs, each runtime as an idle gateway with no
 * channels. Raw units as measured, so the page and the ratios (rounded down)
 * are computed from the same numbers. Method, raw runs and caveats:
 * content/benchmarks.mdx.
 */
export const COMPARE = {
  measured: "28 Nov 2026",
  versions: { claw: "v0.38.0-alpha", openclaw: "2026.11.11", hermes: "v0.23.5" },
  /** Idle RSS of the whole process tree, 30 s after ready, KiB. */
  idleKiB: { claw: 28_528, openclaw: 1_544_480, hermes: 266_404 },
  processes: { claw: 1, openclaw: 5, hermes: 1 },
  /**
   * Install on disk without download caches, bytes. Hermes Agent without its
   * optional browser, ffmpeg and computer-use tools (incl. its uv Python copy);
   * its full default install is `hermesDefaultBytes`. OpenClaw needs Node.js
   * on top, not counted.
   */
  installBytes: { claw: 31_150_512, openclaw: 574_950_496, hermes: 1_509_998_246 },
  hermesDefaultBytes: 2_464_156_078,
  /** Launch to port open, ms (Hermes Agent opens no port without channels: its ready log line). */
  readyMs: { claw: 38, openclaw: 14_288, hermes: 7_584 },
  openclawFullyReadyMs: 21_885,
  needs: { claw: "Nothing else", openclaw: "Node.js 24.16+", hermes: "git and curl" },
} as const

/** docs/reference/providers.md "Provider Catalog" (verified 2026-11-06): 32 rows. */
export const PROVIDER_COUNT = 32
