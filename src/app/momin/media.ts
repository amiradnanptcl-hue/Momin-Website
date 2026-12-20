type Hints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

// Keep video resolution choices separate from data-saving preferences.
export function canPreloadVideo() {
  const { connection } = navigator as Hints;
  return !connection?.saveData && !/2g/.test(connection?.effectiveType || "");
}

export function limitedDevice() {
  const n = navigator as Hints;
  return Boolean(
    n.connection?.saveData ||
    /2g|3g/.test(n.connection?.effectiveType || "") ||
    (n.deviceMemory && n.deviceMemory <= 4) ||
    (n.hardwareConcurrency && n.hardwareConcurrency <= 4),
  );
}

// Use native progressive MP4 decoding. Resolve once when playback is requested.
export function moviePath(
  type: "story" | "turn" | "coast" | "intro",
  lite = false,
) {
  const folder = type === "turn" ? "lab" : "studio";
  const size =
    lite || limitedDevice() || matchMedia("(max-width: 740px)").matches
      ? "lite"
      : "web";
  return `/${folder}/${type}-${size}.mp4`;
}

export function changeToLite(video: HTMLVideoElement, type: "story" | "turn") {
  const src = moviePath(type, true);
  if (video.src.endsWith(src)) return false;
  video.src = src;
  video.play().catch(() => {});
  return true;
}

// Request playback during the tap that mounts the film or reel. Native controls
// remain available if the browser still requires a gesture on the video itself.
export function playOnOpen(video: HTMLVideoElement | null) {
  video?.play().catch(() => {});
}
