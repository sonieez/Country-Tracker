// Pasport üzlüyünün rəngi. Yalnız bu brauzerdə saxlanılır (localStorage).
export const COVERS = [
  { id: "cherry", color: "#8B1538", ink: "#C9A96E" },
  { id: "navy", color: "#1B2756", ink: "#C9A96E" },
  { id: "plum", color: "#4C2A63", ink: "#E8CFA0" },
  { id: "rose", color: "#D8A3B1", ink: "#101A38" },
] as const;

export type Cover = (typeof COVERS)[number];

export function getCover(): Cover {
  try {
    const id = localStorage.getItem("passportCover");
    return COVERS.find((c) => c.id === id) ?? COVERS[0];
  } catch {
    return COVERS[0];
  }
}

export function saveCover(id: Cover["id"]) {
  try {
    localStorage.setItem("passportCover", id);
  } catch {
    // yaddaş bağlıdırsa, seçim yalnız bu səhifədə qalır
  }
}
