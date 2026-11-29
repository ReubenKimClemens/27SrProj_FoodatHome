// Short food tips shown as "Tomi's tip" on Home. One is picked at random each visit.
export const TIPS = [
  "Try yogurt with your oats!",
  "Freeze bananas before they brown for smoothies.",
  "Store herbs in a glass of water like flowers.",
  "Keep onions and potatoes apart so both last longer.",
  "Wrap celery in foil to keep it crunchy.",
  "Put older food at the front of the fridge.",
  "Stale bread makes great croutons or French toast.",
  "Wilted greens still work in soups and stir fries.",
  "Plan one leftovers night a week.",
  "Freeze extra rice in single portions.",
  "Store berries unwashed until you eat them.",
  "Check the fridge before you shop.",
  "Keep tomatoes on the counter, not in the fridge.",
  "Turn overripe fruit into a quick jam.",
  "Label leftovers with the date you made them.",
];

export function randomTip(): string {
  return TIPS[Math.floor(Math.random() * TIPS.length)];
}
