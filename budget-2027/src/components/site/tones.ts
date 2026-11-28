/** Candy card backgrounds. Text on them is always dark (see `.on-card` in globals.css). */
/** four colours only (editor, 29.11.2026): coral = action and risk/deficit/wrong, mustard, sky, mint = improvement */
export type CardTone = "coral" | "mustard" | "sky" | "mint";
/** every tone keeps secondary text ≥ 4.5:1 */
export type TileTone = CardTone;

export const CARD_BG: Record<CardTone, string> = {
  coral: "bg-card-coral",
  mustard: "bg-card-mustard",
  sky: "bg-card-sky",
  mint: "bg-card-mint",
};

/** article classes for a tile: plain surface, or a candy card when a tone is given */
export function tileClass(tone?: TileTone) {
  return tone
    ? `on-card ${CARD_BG[tone]} rounded-3xl p-5 shadow-lg shadow-black/30`
    : "rounded-3xl border border-rule bg-surface p-5";
}
