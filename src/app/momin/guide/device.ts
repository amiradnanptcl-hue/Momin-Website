import devices from "./devices.json";

export const support = "https://support.apple.com/en-us/";
export const modelNames = Object.keys(devices);
export const eras = [
  [2024, 2026],
  [2020, 2023],
  [2016, 2019],
  [2007, 2015],
] as const;

export function device(name: string) {
  const entry = devices[name as keyof typeof devices] as
    (typeof devices)[keyof typeof devices] | undefined;
  const year = entry?.year ?? 0;
  const duo = name === "iPhone Duo";
  const top = year < 2014 || name.includes("(1st)");
  const home =
    !!entry &&
    (year < 2017 || name.startsWith("iPhone 8") || name.includes(" SE"));
  const seven = name.startsWith("iPhone 7");
  const touch = home && (year >= 2014 || name.endsWith("5s"));
  return {
    name,
    entry,
    year,
    duo,
    top,
    home,
    seven,
    face: !!entry && !home && !duo,
    touch: touch || duo,
    island:
      !entry ||
      (year >= 2023 &&
        !name.endsWith("16e") &&
        !name.endsWith("17e") &&
        !duo) ||
      name.startsWith("iPhone 14 Pro"),
    // The Home button on iPhone 8 and SE 2/3 is not part of the force restart.
    chord: home && year < 2017,
    qi: year >= 2017,
    port: !entry
      ? ""
      : year >= 2023
        ? "USB-C"
        : year >= 2012
          ? "Lightning"
          : "30-pin",
    action: year >= 2024 || name.startsWith("iPhone 15 Pro"),
    service: !!entry && (name.includes(" SE") || /^iPhone 1[1-6]/.test(name)),
  };
}
export type Device = ReturnType<typeof device>;
