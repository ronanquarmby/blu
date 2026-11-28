/** Parse a ZAR amount string like "24999.00" or "R 24 999" into minor units. */
export function parseZarToMinor(input: string): number {
  const cleaned = input.replace(/[^\d.,-]/g, "").replace(",", ".");
  if (!cleaned) return 0;
  const value = Number.parseFloat(cleaned);
  if (Number.isNaN(value)) return 0;
  return Math.round(value * 100);
}

export function zarFromMinor(minor: number): string {
  return (minor / 100).toFixed(2);
}
