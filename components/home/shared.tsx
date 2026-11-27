import { ArrowRight, ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * The official RantAI Claw mark (rantai-page public/logo/RantAIClaw *.svg),
 * the same paths at the same 106:100 ratio. The brackets take the text
 * colour, which is the only difference between the Light (#050A30) and Dark
 * (white) files; the slashes keep the logo's blue.
 */
export function ClawMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 106 100" fill="none" aria-hidden="true" focusable="false" className={className}>
      <path
        fill="currentColor"
        d="M35.9643 0C37.0097 0 37.8571 0.844746 37.8571 1.88679V10.3774C37.8571 11.4194 37.0097 12.2642 35.9643 12.2642H17.0357C15.9903 12.2642 15.1429 13.1089 15.1429 14.1509V85.8491C15.1429 86.8911 15.9903 87.7358 17.0357 87.7358H35.9643C37.0097 87.7358 37.8571 88.5806 37.8571 89.6226V98.1132C37.8571 99.1553 37.0097 100 35.9643 100H1.89286C0.847462 100 0 99.1553 0 98.1132V1.88679C0 0.844744 0.847461 0 1.89286 0H35.9643Z"
      />
      <path
        fill="currentColor"
        d="M104.107 0C105.153 0 106 0.844746 106 1.88679V98.1132C106 99.1553 105.153 100 104.107 100H70.0357C68.9903 100 68.1429 99.1553 68.1429 98.1132V89.6226C68.1429 88.5806 68.9903 87.7358 70.0357 87.7358H88.9643C90.0097 87.7358 90.8571 86.8911 90.8571 85.8491V14.1509C90.8571 13.1089 90.0097 12.2642 88.9643 12.2642H70.0357C68.9903 12.2642 68.1429 11.4194 68.1429 10.3774V1.88679C68.1429 0.844746 68.9903 0 70.0357 0H104.107Z"
      />
      <path
        fill="#5CB6F9"
        d="M50.5361 21.6981C51.7798 21.6981 52.6855 22.8732 52.365 24.0711L38.2318 76.9012C38.0108 77.7272 37.2604 78.3019 36.4028 78.3019H25.178C23.9343 78.3019 23.0286 77.1268 23.349 75.9289L37.4823 23.0988C37.7033 22.2728 38.4537 21.6981 39.3112 21.6981H50.5361Z"
      />
      <path
        fill="#5CB6F9"
        d="M80.8217 21.6981C82.0654 21.6981 82.9711 22.8732 82.6506 24.0711L68.5174 76.9012C68.2964 77.7272 67.546 78.3019 66.6884 78.3019H55.4636C54.2199 78.3019 53.3142 77.1268 53.6346 75.9289L67.7679 23.0988C67.9888 22.2728 68.7393 21.6981 69.5968 21.6981H80.8217Z"
      />
    </svg>
  )
}

/** A Simple Icons path (24×24) as an inline mark. Decorative. */
export function BrandGlyph({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}>
      <path fill="currentColor" d={path} />
    </svg>
  )
}

/** Section heading: a short display line and at most two lines below it. */
export function SectionHead({
  id,
  title,
  lead,
  className,
  align = "left",
}: {
  id: string
  title: React.ReactNode
  lead?: React.ReactNode
  className?: string
  align?: "left" | "center"
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", className)}>
      <h2
        id={id}
        className="text-balance text-[2rem] leading-[1.05] font-medium tracking-[-0.035em] text-cream sm:text-[2.75rem] lg:text-[3.25rem]"
      >
        {title}
      </h2>
      {lead && (
        <p
          className={cn(
            "mt-4 max-w-[34rem] text-pretty text-[15px] leading-relaxed text-cream/65 sm:text-[17px]",
            align === "center" && "mx-auto"
          )}
        >
          {lead}
        </p>
      )}
    </div>
  )
}

/**
 * The family's pill button (rantai-page `shared/pill-link.tsx`), in Claw's
 * colours: `solid` is ember with white text, `ink` is the dark pill used on
 * the dusk sky, `outline` the quiet one.
 */
export function PillLink({
  href,
  children,
  variant = "solid",
  icon = "arrow",
  external = false,
  className,
  ...rest
}: {
  href: string
  children: React.ReactNode
  variant?: "solid" | "ink" | "outline" | "outline-ink"
  icon?: "arrow" | "down" | "external" | "none"
  external?: boolean
  className?: string
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className">) {
  const Icon = icon === "external" ? ArrowUpRight : ArrowRight
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
      className={cn(
        "group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.97] motion-reduce:transition-none",
        variant === "solid" && "bg-ember-deep text-white hover:bg-ember-deeper",
        variant === "ink" && "bg-ink text-[#fff7ef] hover:bg-ink/85",
        variant === "outline" &&
          "border border-cream/20 text-cream hover:border-cream/30 hover:bg-cream/[0.07] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]",
        variant === "outline-ink" &&
          "border border-ink/20 text-ink hover:border-ink/30 hover:bg-ink/[0.06] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.4)]",
        className
      )}
    >
      {children}
      {icon !== "none" && (
        <Icon
          aria-hidden="true"
          className={cn(
            "size-4 transition-transform duration-200 motion-reduce:transition-none",
            icon === "external" && "group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
            icon === "arrow" && "group-hover:translate-x-0.5",
            icon === "down" && "rotate-90 group-hover:translate-y-0.5"
          )}
        />
      )}
    </a>
  )
}

/** A small caption under a mock. */
export function Note({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[12px] text-cream/55", className)}>{children}</p>
}

/**
 * The site's own tooltip (no native `title` tooltips on the page): shown on
 * hover and on keyboard focus of the wrapped control, after a short delay.
 */
export function Tip({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("group/tip relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 translate-y-1 rounded-lg bg-[#2a211d] px-2.5 py-1.5 text-[12px] leading-none font-medium whitespace-nowrap text-cream opacity-0 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.6)] transition-[opacity,translate] delay-0 duration-150 ease-out group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-hover/tip:delay-300 group-has-[:focus-visible]/tip:translate-y-0 group-has-[:focus-visible]/tip:opacity-100"
      >
        {label}
      </span>
    </span>
  )
}

/**
 * A shell command, coloured by token with a tiny hand-written tokenizer (no
 * highlighter library): the command, its subcommand, flags, URLs and quoted
 * strings, and the pipe. It wraps only at spaces and after a "/", never at a
 * hyphen or inside a word, so nothing scrolls sideways (DESIGN.md §7).
 * Copying still copies the plain text: the colours are spans, the breaks <wbr>.
 */
export const CMD_COLORS = {
  command: "#ffd59e",
  sub: "#ffb48a",
  flag: "#9ecbff",
  string: "#a8e3b4",
  pipe: "rgb(247 239 232 / 0.55)",
  text: "#f7efe8",
}

export function Cmd({ text }: { text: string }) {
  const words = text.split(" ")
  let expectCommand = true
  let afterBinary = false
  return (
    <>
      {words.map((w, i) => {
        let color = CMD_COLORS.text
        if (w === "|") {
          color = CMD_COLORS.pipe
          expectCommand = true
        } else if (expectCommand) {
          color = CMD_COLORS.command
          expectCommand = false
          afterBinary = w === "rantaiclaw"
        } else if (afterBinary && /^[a-z]/.test(w)) {
          color = CMD_COLORS.sub
          afterBinary = false
        } else if (w.startsWith("-")) color = CMD_COLORS.flag
        else if (/^(https?:|["'])/.test(w) || w.includes("/")) color = CMD_COLORS.string
        const parts = w.split(/(?<=\/)/)
        return (
          <span key={i}>
            {i > 0 && " "}
            <span style={{ color }}>
              {parts.map((p, j) => (
                <span key={j} className="whitespace-nowrap">
                  {p}
                  {j < parts.length - 1 && <wbr />}
                </span>
              ))}
            </span>
          </span>
        )
      })}
    </>
  )
}
