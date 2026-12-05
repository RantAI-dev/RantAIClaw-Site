/**
 * PREVIEW_PALETTE_SWITCH: a preview-only switch between the blue palette and
 * the clay palette (landing.css), so the owner can compare both on one page.
 * Not for production. To drop it once a palette is picked: set this to false
 * (or delete components/home/palette-switch.tsx, this file and their imports
 * in app/(landing)/layout.tsx), then keep one palette in landing.css.
 */
export const PREVIEW_PALETTE_SWITCH = true

export type Palette = "blue" | "clay"

export const PALETTE_STORAGE_KEY = "claw-palette-preview"

/** <meta name="theme-color"> per palette: each palette's page colour. */
export const PALETTE_THEME_COLOR: Record<Palette, string> = { blue: "#f7f7f4", clay: "#f7f4ee" }

/**
 * Runs before the first paint: ?palette=blue|clay wins (and is remembered),
 * else the remembered choice, else clay. Storage can throw (private mode).
 */
export const PALETTE_BOOT_SCRIPT = `(function(){var d=document.documentElement,p=null,k=${JSON.stringify(PALETTE_STORAGE_KEY)};try{var q=new URLSearchParams(location.search).get("palette");if(q==="blue"||q==="clay")p=q}catch(e){}try{if(p)localStorage.setItem(k,p);else p=localStorage.getItem(k)}catch(e){}d.setAttribute("data-palette",p==="blue"?"blue":"clay")})()`
