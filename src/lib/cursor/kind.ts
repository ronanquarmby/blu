export type BluCursor = "air" | "water";

export function cursorForCategory(category: string | null | undefined): BluCursor | null {
  if (category === "dehumidifiers") return "air";
  if (category === "water-systems" || category === "taps") return "water";
  return null;
}
