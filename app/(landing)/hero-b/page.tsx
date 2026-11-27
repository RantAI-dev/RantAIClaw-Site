import type { Metadata } from "next"

import { HeroB } from "@/components/home/hero-b"
import { HeroSwitcher } from "@/components/home/hero-kit"
import { PageRest } from "@/components/home/page-rest"

/** Review page: hero layout B, followed by the rest of the landing as is. */
export const metadata: Metadata = {
  title: { absolute: "RantAI Claw · hero B (review)" },
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
}

export default function HeroPreview() {
  return (
    <>
      <HeroB />
      <PageRest />
      <HeroSwitcher current="b" />
    </>
  )
}
