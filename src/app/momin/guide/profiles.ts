import type devices from "./devices.json";

// Envelope in mm (w, h, depth), camera group, sample finish, display artwork.
// These are visual profiles, not machining or parts-compatibility specifications.
type Camera =
  | "single"
  | "wide"
  | "pair"
  | "stack"
  | "diagonal"
  | "pill"
  | "pro"
  | "shelf"
  | "air"
  | "fold";
type Profile = [number, number, number, Camera, number, number];
const profiles: Record<keyof typeof devices, Profile> = {
  "iPhone Duo": [84.1, 117.8, 11.3, "fold", 0xd8d4ce, 205],
  "iPhone 18 Pro Max": [78, 163.4, 8.75, "shelf", 0x632331, 344],
  "iPhone 18 Pro": [71.9, 150, 8.75, "shelf", 0x772e3f, 348],
  "iPhone 17e": [71.5, 146.7, 7.8, "single", 0xffd5d4, 354],
  "iPhone 17 Pro Max": [78, 163.4, 8.75, "shelf", 0xe66c23, 21],
  "iPhone 17 Pro": [71.9, 150, 8.75, "shelf", 0xda6420, 23],
  "iPhone 17": [71.5, 149.6, 7.95, "pill", 0xbbb7de, 258],
  "iPhone Air": [74.7, 156.2, 5.64, "air", 0xc7d6e2, 212],
  "iPhone 16e": [71.5, 146.7, 7.8, "single", 0x333339, 218],
  "iPhone 16 Pro Max": [77.6, 163, 8.25, "pro", 0xb3aba0, 31],
  "iPhone 16 Pro": [71.5, 149.6, 8.25, "pro", 0xd2b397, 22],
  "iPhone 16 Plus": [77.8, 160.9, 7.8, "pill", 0x44898c, 175],
  "iPhone 16": [71.6, 147.6, 7.8, "pill", 0x5667c5, 224],
  "iPhone 15 Pro Max": [76.7, 159.9, 8.25, "pro", 0x4c556d, 218],
  "iPhone 15 Pro": [70.6, 146.6, 8.25, "pro", 0xa7a196, 34],
  "iPhone 15 Plus": [77.8, 160.9, 7.8, "diagonal", 0xb0d4b9, 145],
  "iPhone 15": [71.6, 147.6, 7.8, "diagonal", 0xffc8cd, 351],
  "iPhone 14 Pro Max": [77.6, 160.7, 7.85, "pro", 0xc7b395, 36],
  "iPhone 14 Pro": [71.5, 147.5, 7.85, "pro", 0x655978, 264],
  "iPhone 14 Plus": [78.1, 160.8, 7.8, "diagonal", 0xa0bdd3, 209],
  "iPhone 14": [71.5, 146.7, 7.8, "diagonal", 0xc8c0df, 253],
  "iPhone SE (3rd)": [67.3, 138.4, 7.3, "single", 0x23282e, 275],
  "iPhone 13 Pro Max": [78.1, 160.8, 7.65, "pro", 0x9db5c9, 210],
  "iPhone 13 Pro": [71.5, 146.7, 7.65, "pro", 0x47594f, 146],
  "iPhone 13": [71.5, 146.7, 7.65, "diagonal", 0x385479, 211],
  "iPhone 13 mini": [64.2, 131.5, 7.65, "diagonal", 0xdabcca, 340],
  "iPhone 12 Pro Max": [78.1, 160.8, 7.4, "pro", 0x214455, 204],
  "iPhone 12 Pro": [71.5, 146.7, 7.4, "pro", 0x2e465d, 199],
  "iPhone 12": [71.5, 146.7, 7.4, "stack", 0x9681c9, 265],
  "iPhone 12 mini": [64.2, 131.5, 7.4, "stack", 0x58766b, 172],
  "iPhone SE (2nd)": [67.3, 138.4, 7.3, "single", 0xa00c20, 357],
  "iPhone 11 Pro": [71.4, 144, 8.1, "pro", 0x525f53, 132],
  "iPhone 11 Pro Max": [77.8, 158, 8.1, "pro", 0x7e8186, 210],
  "iPhone 11": [75.7, 150.9, 8.3, "stack", 0xc3b5da, 276],
  "iPhone XS": [70.9, 143.6, 7.7, "pair", 0xdcb99c, 27],
  "iPhone XS Max": [77.4, 157.5, 7.7, "pair", 0x48474c, 288],
  "iPhone XR": [75.7, 150.9, 8.3, "single", 0x4f9ec8, 205],
  "iPhone X": [70.9, 143.6, 7.7, "pair", 0xd6d8d8, 352],
  "iPhone 8": [67.3, 138.4, 7.3, "single", 0xe9c6ae, 22],
  "iPhone 8 Plus": [78.1, 158.4, 7.5, "wide", 0x525255, 352],
  "iPhone 7": [67.1, 138.3, 7.1, "single", 0x424347, 215],
  "iPhone 7 Plus": [77.9, 158.2, 7.3, "wide", 0xc12132, 4],
  "iPhone SE (1st)": [58.6, 123.8, 7.6, "single", 0xca9887, 348],
  "iPhone 6s": [67.1, 138.3, 7.1, "single", 0xd89d8b, 345],
  "iPhone 6s Plus": [77.9, 158.2, 7.3, "single", 0xb9b9b9, 225],
  "iPhone 6": [67, 138.1, 6.9, "single", 0xa6a6a6, 202],
  "iPhone 6 Plus": [77.8, 158.1, 7.1, "single", 0xe6bf93, 36],
  "iPhone 5s": [58.6, 123.8, 7.6, "single", 0xaaabae, 218],
  "iPhone 5c": [59.2, 124.4, 8.97, "single", 0x43afd9, 197],
  "iPhone 5": [58.6, 123.8, 7.6, "single", 0x44454c, 212],
  "iPhone 4s": [58.6, 115.2, 9.3, "single", 0xe5e4df, 197],
  "iPhone 4": [58.6, 115.2, 9.3, "single", 0x222224, 195],
  "iPhone 3GS": [62.1, 115.5, 12.3, "single", 0xe4e4df, 196],
  "iPhone 3G": [62.1, 115.5, 12.3, "single", 0x161616, 201],
  "iPhone (original)": [61, 115, 11.6, "single", 0xafafaf, 197],
};
export function profile(name: string) {
  const [w, h, z, layout, finish, hue] =
    profiles[name as keyof typeof profiles];
  return { w, h, z, layout, finish, hue };
}
