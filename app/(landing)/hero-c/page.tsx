import type { Metadata } from "next"

import { HeroC } from "@/components/home/hero-c"
import { HeroSwitcher } from "@/components/home/hero-kit"
import { PageRest } from "@/components/home/page-rest"

/** Review page: hero layout C, followed by the rest of the landing as is. */
export const metadata: Metadata = {
  title: { absolute: "RantAI Claw · hero C (review)" },
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
}

export default function HeroPreview() {
  return (
    <>
      <HeroC />
      <PageRest />
      <HeroSwitcher current="c" />
    </>
  )
}
