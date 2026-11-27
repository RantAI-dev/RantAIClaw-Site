import { Hero } from "@/components/home/hero"
import { ChannelsSection } from "@/components/home/channels-section"
import { ProductSection } from "@/components/home/product-section"
import { LightSection } from "@/components/home/light-section"
import { ModelsSection } from "@/components/home/models-section"
import { InstallSection } from "@/components/home/install-section"
import { FAQ, FaqSection } from "@/components/home/faq-section"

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
      <div className="relative">
        <div aria-hidden="true" className="cl-stars pointer-events-none absolute inset-0" />
        <div className="relative">
          <ChannelsSection />
          <ProductSection />
          <LightSection />
          <ModelsSection />
          <InstallSection />
          <FaqSection />
        </div>
      </div>
    </>
  )
}
