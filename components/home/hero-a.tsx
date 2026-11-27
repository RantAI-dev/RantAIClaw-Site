"use client"

import { ChatScreen } from "@/components/home/chat-skins"
import { Ctas, Dock, Headline, Lead, Reassure, Sky, useHeroCycle } from "@/components/home/hero-kit"

/**
 * Hero A, the centred stack: the headline, words and buttons centred at
 * the top, and one big chat window below them as the product shot, the
 * sun setting behind it. The app dock is the window's own tab strip.
 */
export function HeroA() {
  const { idx, skin, shown, typing, animate, pick, sectionRef, sunRef } = useHeroCycle()

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <Sky sunRef={sunRef} navDarkFrom="72%" sunClass="w-[150vw] left-[-25vw] top-[44%] max-w-none lg:w-[64vw] lg:left-[18vw] lg:top-[38%]" />

      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 pt-28 pb-[16vh] text-center sm:px-8 lg:pt-32 lg:pb-[24vh]">
        <Headline skin={skin} animate={animate} align="center" />
        <Lead className="mx-auto" />
        <Ctas className="justify-center" />
        <Reassure wide="lg" />

        <div className="mt-12 w-full max-w-[760px] lg:mt-14">
          <div className="overflow-hidden rounded-[24px] bg-ink/80 text-left shadow-[0_40px_100px_-30px_rgb(40_10_0/0.7)] backdrop-blur-md">
            {/* The dock is the window's tab strip: the apps the same agent answers in. */}
            <div className="flex items-center justify-between gap-3 px-2 py-1.5 sm:px-3">
              <Dock idx={idx} pick={pick} labels className="max-md:mx-auto bg-transparent p-0 backdrop-blur-none" />
              <span className="mr-2 hidden text-[12px] whitespace-nowrap text-cream/60 lg:block">One agent · five apps</span>
            </div>
            <ChatScreen key={skin.id} app={skin.id} lines={skin.lines.slice(0, shown)} typing={typing} fresh={animate} className="h-[400px] sm:h-[440px] lg:h-[460px]" />
          </div>
        </div>
      </div>
    </section>
  )
}
