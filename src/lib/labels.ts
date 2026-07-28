// Per-browser custom names for the two sidebar sections (§06).
// ponytail: localStorage per browser; move to per-user DB prefs with the rest.
export const LABEL_KEYS = { personal: "lv-label-personal", family: "lv-label-family" };
export const DEFAULT_LABELS = { personal: "Personal", family: "Family" };

export function readLabels(): { personal: string; family: string } {
  if (typeof localStorage === "undefined") return { ...DEFAULT_LABELS };
  return {
    personal: localStorage.getItem(LABEL_KEYS.personal) || DEFAULT_LABELS.personal,
    family: localStorage.getItem(LABEL_KEYS.family) || DEFAULT_LABELS.family,
  };
}
