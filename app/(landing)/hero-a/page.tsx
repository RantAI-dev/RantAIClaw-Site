import type { Metadata } from "next"

import { HeroA } from "@/components/home/hero-a"
import { HeroSwitcher } from "@/components/home/hero-kit"
import { PageRest } from "@/components/home/page-rest"

/** Review page: hero layout A, followed by the rest of the landing as is. */
export const metadata: Metadata = {
  title: { absolute: "RantAI Claw · hero A (review)" },
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
}

export default function HeroPreview() {
  return (
    <>
      <HeroA />
      <PageRest />
      <HeroSwitcher current="a" />
    </>
  )
}
