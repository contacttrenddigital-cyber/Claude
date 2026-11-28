/** Candy card backgrounds. Text on them is always dark (see `.on-card` in globals.css). */
export type CardTone = "sky" | "mustard" | "blue" | "mint" | "peach" | "sand";
/** every tone keeps secondary text ≥ 4.5:1 */
export type TileTone = CardTone;

export const CARD_BG: Record<CardTone, string> = {
  sky: "bg-card-sky",
  mustard: "bg-card-mustard",
  blue: "bg-card-blue",
  mint: "bg-card-mint",
  peach: "bg-card-peach",
  sand: "bg-card-sand",
};

/** article classes for a tile: plain surface, or a candy card when a tone is given */
export function tileClass(tone?: TileTone) {
  return tone
    ? `on-card ${CARD_BG[tone]} rounded-3xl p-5 shadow-lg shadow-black/30`
    : "rounded-3xl border border-rule bg-surface p-5";
}
