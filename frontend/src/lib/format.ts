// 3.0 -> "3", 3.4 -> "3.4", 3.46 -> "3.5"
export function formatRating(value: number): string {
  return String(Number(value.toFixed(1)));
}