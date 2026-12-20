// Revision of the checked-in artwork. Change this with the gallery and
// baked surfaces so a cached transfer cannot mix two different geometries.
export const artworkRevision = "?v=bd8b5dc";
export function asset(key: string, base = "/checkup/") {
  const revision =
    key.startsWith("pair-") || key === "mini-301318"
      ? artworkRevision
      : key.startsWith("mini-")
        ? "?v=2"
        : "";
  return base + key + ".webp" + revision;
}
