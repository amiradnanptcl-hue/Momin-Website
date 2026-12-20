// Screen diagonal in inches, chipset and source references.
// The Duo has two separate display sizes. Keep the chip suffix for Pro models.
const details: Record<string, [string, string]> = {
  "iPhone Duo": ["5.4″ / 7.6″", "A20 Pro"],
  "iPhone 18 Pro Max": ["6.9″", "A20 Pro"],
  "iPhone 18 Pro": ["6.3″", "A20 Pro"],
  "iPhone 17e": ["6.1″", "A19"],
  "iPhone 17 Pro Max": ["6.9″", "A19 Pro"],
  "iPhone 17 Pro": ["6.3″", "A19 Pro"],
  "iPhone 17": ["6.3″", "A19"],
  "iPhone Air": ["6.5″", "A19 Pro"],
  "iPhone 16e": ["6.1″", "A18"],
  "iPhone 16 Pro Max": ["6.9″", "A18 Pro"],
  "iPhone 16 Pro": ["6.3″", "A18 Pro"],
  "iPhone 16 Plus": ["6.7″", "A18"],
  "iPhone 16": ["6.1″", "A18"],
  "iPhone 15 Pro Max": ["6.7″", "A17 Pro"],
  "iPhone 15 Pro": ["6.1″", "A17 Pro"],
  "iPhone 15 Plus": ["6.7″", "A16"],
  "iPhone 15": ["6.1″", "A16"],
  "iPhone 14 Pro Max": ["6.7″", "A16"],
  "iPhone 14 Pro": ["6.1″", "A16"],
  "iPhone 14 Plus": ["6.7″", "A15"],
  "iPhone 14": ["6.1″", "A15"],
  "iPhone SE (3rd)": ["4.7″", "A15"],
  "iPhone 13 Pro Max": ["6.7″", "A15"],
  "iPhone 13 Pro": ["6.1″", "A15"],
  "iPhone 13": ["6.1″", "A15"],
  "iPhone 13 mini": ["5.4″", "A15"],
  "iPhone 12 Pro Max": ["6.7″", "A14"],
  "iPhone 12 Pro": ["6.1″", "A14"],
  "iPhone 12": ["6.1″", "A14"],
  "iPhone 12 mini": ["5.4″", "A14"],
};
export function modelFacts(name: string) {
  const item = details[name];
  if (!item) return;
  const [display, chip] = item;
  const guide =
    name === "iPhone SE (3rd)" ? "iPhone_SE_2022" : name.replaceAll(" ", "_");
  return { display, chip, guide: "https://www.ifixit.com/Device/" + guide };
}

export const views: Record<number, string[]> = {
  301318: ["cover", "rear", "hinge", "open", "detail"],
  301317: ["detail"],
  301316: ["detail", "finish"],
  301285: ["detail"],
  301076: ["detail", "finish"],
  301046: ["detail", "finish"],
  301045: ["detail", "finish"],
  301246: ["detail", "finish"],
  301245: ["detail", "finish"],
  301247: ["detail", "finish"],
  301244: ["angle", "finish"],
  301048: ["edge", "finish"],
  301047: ["edge", "finish"],
};
