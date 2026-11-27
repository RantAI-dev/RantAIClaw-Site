"use client"

import { cn } from "@/lib/utils"
import { ChatScreen } from "@/components/home/chat-skins"
import { SKINS } from "@/components/home/channel-skins"
import { Ctas, Dock, Headline, Lead, Reassure, Sky, useHeroCycle } from "@/components/home/hero-kit"

/**
 * Hero B, the fanned deck: all five app windows are on the table at once,
 * fanned behind one another under a centred headline. The front one is
 * live; the dock, or a click on any window behind, brings that app to the
 * front, and the headline follows. On phones the deck stacks vertically,
 * each window behind showing its header above the front one.
 */

// Slot by distance from the front: 0 front, then right/left alternately.
const FAN = [
  { x: 0, r: 0, s: 1, z: 50 },
  { x: 250, r: 7, s: 0.88, z: 40 },
  { x: -250, r: -7, s: 0.88, z: 40 },
  { x: 430, r: 13, s: 0.78, z: 30 },
  { x: -430, r: -13, s: 0.78, z: 30 },
]
const STACK = [
  { y: 0, s: 1, z: 50 },
  { y: -22, s: 0.95, z: 40 },
  { y: -42, s: 0.9, z: 30 },
  { y: -60, s: 0.85, z: 20 },
  { y: -76, s: 0.8, z: 10 },
]

function slotOf(i: number, front: number) {
  const d = (i - front + SKINS.length) % SKINS.length // 0..4 clockwise
  // 1 → right1, 2 → right2, 3 → left2, 4 → left1, mapped to the fan's order.
  return [0, 1, 3, 4, 2][d]
}

export function HeroB() {
  const { idx, skin, shown, typing, animate, pick, sectionRef, sunRef } = useHeroCycle()

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <Sky sunRef={sunRef} navDarkFrom="74%" sunClass="w-[150vw] left-[-25vw] top-[48%] max-w-none lg:w-[60vw] lg:left-[20vw] lg:top-[40%]" />

      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 pt-28 pb-[16vh] text-center sm:px-8 lg:pt-32 lg:pb-[22vh]">
        <Headline skin={skin} animate={animate} align="center" />
        <Lead className="mx-auto" />
        <Ctas className="justify-center" />
        <Reassure wide="lg" />

        {/* The deck. Desktop: a fan. Phone: a vertical stack. */}
        <div className="relative mt-24 h-[420px] w-full max-w-[360px] sm:mt-20 lg:mt-16 lg:h-[460px]">
          {SKINS.map((s, i) => {
            const slot = slotOf(i, idx)
            const front = slot === 0
            const fan = FAN[slot]
            const stack = STACK[slot]
            return (
              <div
                key={s.id}
                className={cn(
                  "absolute inset-0 overflow-hidden rounded-[22px] text-left shadow-[0_30px_80px_-30px_rgb(30_8_0/0.75)] transition-[transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  !front && "brightness-[0.82]"
                )}
                style={
                  {
                    zIndex: fan.z,
                    "--fx": `${fan.x}px`,
                    "--fr": `${fan.r}deg`,
                    "--fs": fan.s,
                    "--sy": `${stack.y}px`,
                    "--ss": stack.s,
                  } as React.CSSProperties
                }
                data-slot={slot}
              >
                <div className="cl-deck-card size-full">
                  <ChatScreen
                    app={s.id}
                    lines={front ? s.lines.slice(0, shown) : s.lines}
                    typing={front && typing}
                    fresh={front && animate}
                    className="h-full"
                  />
                </div>
                {!front && (
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    aria-label={`Bring ${s.name} to the front`}
                    className="absolute inset-0 cursor-pointer rounded-[22px] transition-[background-color] duration-200 hover:bg-white/[0.06] focus-visible:outline-offset-[-4px]"
                  />
                )}
              </div>
            )
          })}
        </div>
        <Dock idx={idx} pick={pick} className="relative z-[60] mx-auto mt-6" />
      </div>
    </section>
  )
}
