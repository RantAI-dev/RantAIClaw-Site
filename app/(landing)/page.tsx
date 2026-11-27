import { Hero } from "@/components/home/hero"
import { FAQ } from "@/components/home/faq-section"
import { PageRest } from "@/components/home/page-rest"
import { HeroSwitcher } from "@/components/home/hero-kit"

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "RantAI Claw",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Linux, macOS, Windows",
    license: "https://www.gnu.org/licenses/agpl-3.0.html",
    url: "https://claw.rantai.dev/",
    codeRepository: "https://github.com/RantAI-dev/RantAIClaw",
    publisher: { "@type": "Organization", name: "RantAI", url: "https://rantai.dev" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  },
]

/**
 * The landing page: one evening, from dusk to just before midnight. The sky
 * sets behind the hero, and the rest of the page is the night the agent
 * keeps working through; the chats' clocks run from 18:41 to 23:58.
 */
export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <PageRest />
      {/* Review aid while the owner compares hero layouts; remove after. */}
      <HeroSwitcher current="current" />
    </>
  )
}
