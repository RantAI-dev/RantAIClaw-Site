import { ChannelsSection } from "@/components/home/channels-section"
import { ProductSection } from "@/components/home/product-section"
import { LightSection } from "@/components/home/light-section"
import { ModelsSection } from "@/components/home/models-section"
import { InstallSection } from "@/components/home/install-section"
import { FaqSection } from "@/components/home/faq-section"

/** Everything after the hero: the night, with its faint stars. */
export function PageRest() {
  return (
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
  )
}
