// Appearance prefs — persisted to localStorage per browser.
// ponytail: localStorage now; migrate to per-user DB prefs when auth lands.

export const THEMES = ["light", "dark", "system"] as const;
export const ACCENTS = [
  { key: "evergreen", label: "Evergreen", hue: 165 },
  { key: "ocean", label: "Ocean", hue: 245 },
  { key: "amber", label: "Amber", hue: 75 },
  { key: "rose", label: "Rose", hue: 18 },
] as const;
export const STYLES = [
  { key: "warm", label: "Warm", note: "Editorial serif, rounded" },
  { key: "modern", label: "Modern", note: "Geometric, roomy" },
  { key: "clean", label: "Clean", note: "Crisp, flat, light" },
  { key: "minimal", label: "Minimal", note: "Sharp, no frills" },
] as const;

export type Theme = (typeof THEMES)[number];
export type Accent = (typeof ACCENTS)[number]["key"];
export type StyleName = (typeof STYLES)[number]["key"];

export const KEYS = { theme: "lv-theme", accent: "lv-accent", style: "lv-style" };

export type Prefs = { theme: Theme; accent: Accent; style: StyleName };
export const DEFAULTS: Prefs = { theme: "system", accent: "evergreen", style: "warm" };

export function readPrefs(): Prefs {
  if (typeof localStorage === "undefined") return DEFAULTS;
  return {
    theme: (localStorage.getItem(KEYS.theme) as Theme) || DEFAULTS.theme,
    accent: (localStorage.getItem(KEYS.accent) as Accent) || DEFAULTS.accent,
    style: (localStorage.getItem(KEYS.style) as StyleName) || DEFAULTS.style,
  };
}

// Is the effective theme currently dark? (resolves "system" via matchMedia)
export function effectiveDark(): boolean {
  const p = readPrefs();
  return (
    p.theme === "dark" ||
    (p.theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  );
}

// Set just the light/dark theme and apply immediately.
export function setTheme(theme: Theme) {
  const next = { ...readPrefs(), theme };
  localStorage.setItem(KEYS.theme, theme);
  applyPrefs(next);
}

// Apply prefs to <html> (dark class + data attrs). Resolves "system" via matchMedia.
export function applyPrefs(p: Prefs) {
  const d = document.documentElement;
  const dark =
    p.theme === "dark" ||
    (p.theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  d.classList.toggle("dark", dark);
  d.setAttribute("data-accent", p.accent);
  d.setAttribute("data-style", p.style);
}

// Inline no-flash script — runs before paint so tokens are set on first render.
export const INIT_SCRIPT = `(function(){try{var d=document.documentElement,g=localStorage,t=g.getItem('${KEYS.theme}')||'system',a=g.getItem('${KEYS.accent}')||'evergreen',s=g.getItem('${KEYS.style}')||'warm',dk=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme:dark)').matches);d.classList.toggle('dark',dk);d.setAttribute('data-accent',a);d.setAttribute('data-style',s);}catch(e){}})();`;
