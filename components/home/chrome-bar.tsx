import { ArrowLeft, ArrowRight, Info, MoreVertical, Plus, RotateCw, Star, X } from "lucide-react"

import { withBase } from "@/lib/path"

/**
 * Google Chrome's top on macOS, dark theme: the tab strip with the traffic
 * lights, then the toolbar with the address bar. The web console is a page in
 * the browser, so it is shown inside this, in the hero and in the product
 * section alike. Pass interactive `lights` in the hero; elsewhere they are
 * drawn. Below sm only the address bar is kept.
 */
export function ChromeBar({ title, url, lights, drag }: { title: string; url: string; lights?: React.ReactNode; drag?: boolean }) {
  return (
    <>
      <div data-drag={drag ? "" : undefined} className="flex h-10 shrink-0 cursor-default items-end gap-2 bg-[#1f2023] pl-3 max-sm:hidden">
        <span className="mb-[14px] self-end">
          {lights ?? (
            <span aria-hidden="true" className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-[#ff5f57]" />
              <span className="size-3 rounded-full bg-[#febc2e]" />
              <span className="size-3 rounded-full bg-[#28c840]" />
            </span>
          )}
        </span>
        <span aria-hidden="true" className="ml-3 flex h-8 max-w-[220px] min-w-0 items-center gap-2 rounded-t-[10px] bg-[#35363a] px-3 text-[12px] text-white/85">
          {/* eslint-disable-next-line @next/next/no-img-element -- the console's own favicon mark */}
          <img src={withBase("/home/v2/rantaiclaw-mark.png")} alt="" width={16} height={16} className="size-4 shrink-0 rounded-[3px]" />
          <span className="truncate">{title}</span>
          <X className="size-3 shrink-0 text-white/50" />
        </span>
        <Plus aria-hidden="true" className="mb-2 size-4 shrink-0 text-white/50" />
      </div>
      <div aria-hidden="true" className="flex h-9 shrink-0 items-center gap-2 bg-[#35363a] px-2 text-white/60">
        <ArrowLeft className="size-4 max-sm:hidden" />
        <ArrowRight className="size-4 text-white/30 max-sm:hidden" />
        <RotateCw className="size-3.5 max-sm:hidden" />
        <span className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#202124] px-3 text-[12.5px]">
          <Info className="size-3.5 shrink-0" />
          <span className="truncate text-white/85">{url}</span>
          <Star className="ml-auto size-3.5 shrink-0" />
        </span>
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#5c6bc0] text-[11px] font-semibold text-white">Y</span>
        <MoreVertical className="size-4 shrink-0" />
      </div>
    </>
  )
}
