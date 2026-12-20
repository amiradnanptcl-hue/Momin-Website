// Content bounds in the original product plates. The bezel, cameras and
// buttons belong to the mesh. The display uses the same photo as the gallery.
const samples: Record<number, [string, number, number, number, number]> = {
  301318: ["cover", 1383, 234, 724, 1050],
  301317: ["pair", 391, 62, 400, 876],
  301316: ["finish", 274, 117, 287, 631],
  301285: ["pair", 447, 42, 418, 916],
  301246: ["finish", 256, 59, 313, 688],
  301245: ["finish", 270, 117, 282, 630],
  301247: ["finish", 266, 119, 290, 628],
  301244: ["finish", 264, 91, 303, 656],
  301076: ["finish", 271, 136, 280, 606],
  301048: ["finish", 260, 60, 316, 686],
  301047: ["finish", 267, 118, 289, 630],
  301046: ["finish", 263, 71, 309, 673],
  301045: ["finish", 269, 129, 283, 616],
  301003: ["finish", 261, 59, 316, 688],
  300993: ["finish", 268, 121, 287, 627],
  301004: ["finish", 241, 61, 314, 685],
  300991: ["finish", 248, 117, 288, 629],
  300881: ["finish", 248, 62, 311, 682],
  300880: ["finish", 269, 121, 283, 624],
  300879: ["finish", 235, 63, 313, 681],
  300878: ["finish", 248, 125, 285, 618],
  300430: ["finish", 245, 67, 310, 677],
  300429: ["finish", 258, 126, 285, 616],
  300428: ["finish", 242, 128, 284, 616],
  300426: ["finish", 253, 193, 254, 552],
  300240: ["finish", 238, 67, 307, 677],
  300242: ["finish", 244, 129, 281, 615],
  300241: ["finish", 242, 128, 282, 615],
  300239: ["finish", 251, 193, 251, 550],
};

export async function screenImage(id: number, base = "/checkup/") {
  if (!samples[id]) return;
  const [key, ...region] = samples[id];
  const img = new Image();
  if (base.startsWith("https://")) img.crossOrigin = "anonymous";
  img.src = base + key + "-" + id + ".webp" + (key === "pair" ? "?v=hd1" : "");
  await img.decode();
  return { img, region };
}
export type ScreenImage = Awaited<ReturnType<typeof screenImage>>;
