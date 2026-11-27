"use client"

import { ChatScreen } from "@/components/home/chat-skins"
import { Ctas, Dock, Headline, Lead, Reassure, Sky, useHeroCycle } from "@/components/home/hero-kit"

/**
 * S1, the hero (the current layout: text left, the chat app right). Dusk:
 * the headline says the agent "speaks to" a chat app, and the chat window
 * beside it is that app, in its own dark theme, with the agent answering.
 * Every few seconds both move to the next app; a visitor can also pick one.
 */
export function Hero() {
  const { idx, skin, shown, typing, animate, pick, sectionRef, sunRef } = useHeroCycle()

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <Sky sunRef={sunRef} sunClass="w-[150vw] max-w-[1100px] max-lg:top-[46%] max-lg:left-[-25vw] lg:top-[26%] lg:right-[0%] lg:w-[46vw]" />

      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-5 pt-28 pb-[14vh] sm:px-8 lg:min-h-[100svh] lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16 lg:pt-32 lg:pb-[30vh] xl:gap-24">
        <div className="text-center lg:text-left">
          <Headline skin={skin} animate={animate} />
          <Lead className="mx-auto lg:mx-0" />
          <Ctas className="justify-center lg:justify-start" />
          <Reassure />
        </div>

        <div className="mx-auto w-full max-w-[400px] lg:mx-0">
          <div className="overflow-hidden rounded-[22px] shadow-[0_30px_80px_-30px_rgb(40_10_0/0.6)]">
            <ChatScreen key={skin.id} app={skin.id} lines={skin.lines.slice(0, shown)} typing={typing} fresh={animate} className="h-[400px] sm:h-[440px] lg:h-[480px]" />
          </div>
          <Dock idx={idx} pick={pick} className="mx-auto mt-4" />
        </div>
      </div>
    </section>
  )
}
