"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Menu, X } from "lucide-react"

import { cn } from "@/lib/utils"

import { LINKS, NAV_ANCHORS } from "@/lib/site"
import { ClawMark, Tip } from "@/components/home/shared"

/**
 * The family top bar: rantai-page `components/layout/navbar.tsx`, 1:1 in
 * structure and size (h-16 bar in a 1440 px container, 28 px mark + 19 px
 * semibold wordmark, pill links, EN · ID, one primary pill, a sheet below
 * lg), by way of the Lakehouse site's static-export version (native
 * <dialog> sheet, scroll spy, no per-scroll re-render).
 *
 * Like rantai.dev's bar it turns dark while a dark section sits under it
 * (`[data-nav-dark]`); the Claw page has no dark section, so it stays light. All
 * state is written as attributes on the header, so scrolling never
 * re-renders React.
 */

const pill =
  "inline-block rounded-full px-3.5 py-2 text-sm text-[var(--bar-fg)]/70 transition-[background-color,color,transform] duration-200 ease-out hover:bg-[var(--bar-fg)]/[0.08] hover:text-[var(--bar-fg)] active:scale-[0.97] aria-[current]:bg-[var(--bar-fg)]/[0.1] aria-[current]:text-[var(--bar-fg)] motion-reduce:transition-none"

const sheetLink =
  "group flex min-h-14 items-center justify-between border-b border-fg/10 text-lg font-medium text-fg/60 transition-colors duration-200 hover:text-fg aria-[current]:text-fg"

const links = [
  ...NAV_ANCHORS.map((a) => ({ href: a.href, label: a.label, spy: a.href as string | undefined })),
  { href: LINKS.docs, label: "Docs", spy: undefined },
  { href: LINKS.email, label: "Contact", spy: undefined },
]

function LanguageSwitch({ size = "sm", className = "" }: { size?: "sm" | "lg"; className?: string }) {
  // EN · ID, as in the family. Indonesian is not written yet, so ID is shown but inert.
  const pad = size === "lg" ? "px-5 py-2.5 text-sm" : "px-2.5 py-1 text-xs"
  return (
    <div role="group" aria-label="Language" className={`flex items-center rounded-full bg-[var(--bar-fg)]/[0.07] p-0.5 ${className}`}>
      <span aria-current="true" className={`rounded-full font-medium ${pad} bg-white text-[var(--bar-fg)] shadow-[0_1px_2px_rgb(0_0_0/0.08)]`}>
        EN
      </span>
      <Tip label="Bahasa Indonesia is coming soon" className="[&_[role=tooltip]]:top-full [&_[role=tooltip]]:bottom-auto [&_[role=tooltip]]:mt-2 [&_[role=tooltip]]:mb-0">
        <span aria-disabled="true" className={`rounded-full font-medium ${pad} cursor-default text-[var(--bar-fg)]/55`}>
          ID
        </span>
      </Tip>
    </div>
  )
}

export function TopBar() {
  // The bar's Install stays quiet (ghost) while the hero's own Install button
  // is on screen, and becomes the main button once that one scrolls away.
  const [heroCta, setHeroCta] = useState(true)
  useEffect(() => {
    const el = document.querySelector("[data-hero-cta]")
    if (!el) {
      setHeroCta(false)
      return
    }
    const io = new IntersectionObserver(([e]) => setHeroCta(e.isIntersecting), { rootMargin: "-64px 0px 0px 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const headerRef = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const sheetId = useId()

  // Scrolled glass, and light/dark by what is under the bar.
  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    let frame = 0
    const apply = () => {
      frame = 0
      const scrolled = window.scrollY > 8
      if (header.hasAttribute("data-scrolled") !== scrolled) header.toggleAttribute("data-scrolled", scrolled)
      const dark = [...document.querySelectorAll<HTMLElement>("[data-nav-dark]")].some((el) => {
        const r = el.getBoundingClientRect()
        return r.top <= 48 && r.bottom >= 16
      })
      if (header.hasAttribute("data-dark") !== dark) header.toggleAttribute("data-dark", dark)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }
    apply()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  // Scroll spy: the section crossing the middle of the screen lights its link.
  useEffect(() => {
    const roots = [headerRef.current, dialogRef.current]
    const owner = new Map<string, string>()
    for (const a of NAV_ANCHORS) for (const id of a.spy) owner.set(id, a.href)
    const order = NAV_ANCHORS.flatMap((a) => [...a.spy])
    const visible = new Set<string>()
    let current: string | null = null
    const paint = () => {
      const id = order.filter((s) => visible.has(s)).at(-1) ?? null
      const href = id ? (owner.get(id) ?? null) : null
      if (href === current) return
      current = href
      for (const root of roots) {
        root?.querySelectorAll<HTMLAnchorElement>("a[data-spy]").forEach((a) => {
          if (a.dataset.spy === href) a.setAttribute("aria-current", "location")
          else a.removeAttribute("aria-current")
        })
      }
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id)
          else visible.delete(e.target.id)
        }
        paint()
      },
      { rootMargin: "-45% 0px -50% 0px" }
    )
    for (const id of order) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [])

  // The phone sheet.
  const openSheet = () => {
    const d = dialogRef.current
    if (!d || d.open) return
    d.showModal()
    document.documentElement.style.overflow = "hidden"
    buttonRef.current?.setAttribute("aria-expanded", "true")
  }
  const closeSheet = () => dialogRef.current?.close()
  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    const onClose = () => {
      document.documentElement.style.overflow = ""
      buttonRef.current?.setAttribute("aria-expanded", "false")
      buttonRef.current?.focus({ preventScroll: true })
    }
    const onBackdrop = (e: MouseEvent) => {
      if (e.target === d) d.close()
    }
    const mq = window.matchMedia("(min-width: 64rem)")
    const onWide = () => {
      if (mq.matches && d.open) d.close()
    }
    d.addEventListener("close", onClose)
    d.addEventListener("click", onBackdrop)
    mq.addEventListener("change", onWide)
    return () => {
      d.removeEventListener("close", onClose)
      d.removeEventListener("click", onBackdrop)
      mq.removeEventListener("change", onWide)
    }
  }, [])

  return (
    <header
      ref={headerRef}
      className="group/bar fixed inset-x-0 top-0 z-50 border-b border-transparent [--bar-bg:#f7f7f4] [--bar-fg:#0b1026] text-[var(--bar-fg)] transition-[background-color,border-color,color] duration-500 data-[dark]:[--bar-bg:#0b1026] data-[dark]:[--bar-fg:#f7f7f4] data-[scrolled]:border-[var(--bar-fg)]/10 data-[scrolled]:bg-[var(--bar-bg)]/80 data-[scrolled]:backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-10">
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5 rounded-lg text-[var(--bar-fg)] transition-opacity hover:opacity-75 max-lg:min-h-10"
          >
            <ClawMark className="h-7 w-auto" />
            <span className="text-[19px] font-semibold tracking-[-0.03em] whitespace-nowrap max-[359px]:text-[17px]">
              RantAI Claw
            </span>
          </a>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} data-spy={l.spy} className={pill}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitch className="hidden lg:flex" />
          <a
            href="#install"
            className={cn(
              "group inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-[background-color,color,transform] duration-200 ease-out active:scale-[0.97] lg:h-9",
              heroCta
                ? "bg-transparent text-[var(--bar-fg)] hover:bg-[var(--bar-fg)]/[0.08]"
                : "bg-[var(--bar-fg)] text-[var(--bar-bg)] hover:bg-[var(--bar-fg)]/85"
            )}
          >
            Install
          </a>
          <button
            ref={buttonRef}
            type="button"
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded="false"
            aria-controls={sheetId}
            onClick={openSheet}
            className="-mr-2 grid size-10 place-items-center rounded-full text-[var(--bar-fg)]/85 transition-[background-color,color,transform] duration-200 ease-out hover:bg-[var(--bar-fg)]/[0.08] hover:text-[var(--bar-fg)] active:scale-95 lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        id={sheetId}
        aria-labelledby={`${sheetId}-title`}
        className="cl-sheet fixed inset-y-0 right-0 left-auto m-0 h-[100dvh] max-h-none w-3/4 max-w-none flex-col gap-4 overflow-y-auto border-l border-fg/10 bg-page p-0 text-sm text-fg [--bar-bg:#f7f7f4] [--bar-fg:#0b1026] backdrop:bg-black/50 backdrop:backdrop-blur-xs sm:max-w-sm"
      >
        <div className="flex flex-col gap-0.5 p-4 pr-14">
          <p id={`${sheetId}-title`} className="text-base font-medium text-fg">
            RantAI Claw
          </p>
          <p className="text-sm text-fg/60">A Rust runtime for AI agents.</p>
        </div>
        <button
          type="button"
          onClick={closeSheet}
          aria-label="Close menu"
          className="absolute top-2 right-2 grid size-10 place-items-center rounded-full text-fg/75 transition-[background-color,color,transform] duration-200 hover:bg-fg/[0.08] hover:text-fg active:scale-90"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
        <nav aria-label="Main" className="flex flex-1 flex-col px-4 pb-8">
          <ul>
            {[{ href: "#top", label: "Home", spy: undefined }, ...links].map((l) => (
              <li key={l.href}>
                <a href={l.href} data-spy={l.spy} onClick={closeSheet} className={sheetLink}>
                  {l.label}
                  <span
                    aria-hidden="true"
                    className="mr-1 size-1.5 rounded-full bg-accent opacity-0 transition-opacity duration-200 group-aria-[current]:opacity-100"
                  />
                </a>
              </li>
            ))}
          </ul>
          <LanguageSwitch size="lg" className="mt-8 self-start" />
        </nav>
      </dialog>
    </header>
  )
}
