// Pasport üzlüyünün rəngləri. Seçim database-də saxlanılır (User.passportColor).
export const COVERS = [
  { id: "cherry", color: "#8B1538", ink: "#C9A96E" },
  { id: "navy", color: "#1B2756", ink: "#C9A96E" },
  { id: "plum", color: "#4C2A63", ink: "#E8CFA0" },
  { id: "rose", color: "#D8A3B1", ink: "#101A38" },
] as const;

export type Cover = (typeof COVERS)[number];

// database-dəki addan rəngi tapır; seçilməyibsə cherry
export function getCover(id?: string | null): Cover {
  return COVERS.find((c) => c.id === id) ?? COVERS[0];
}
