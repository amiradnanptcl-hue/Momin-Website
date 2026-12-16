import { useEffect, useState, type RefObject } from "react";
import { Pause, Play } from "lucide-react";

// Only run a tour once its illustration is visible below the fixed header.
export function usePlaybackArea(target: RefObject<HTMLElement | null>) {
  const [visible, see] = useState(false);
  const [pageActive, setPageActive] = useState(false);
  const [reduced, reduce] = useState(true);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => reduce(motion.matches);
    function visibility() {
      setPageActive(!document.hidden);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        see(entry.isIntersecting && entry.intersectionRatio >= 0.55);
      },
      { threshold: [0, 0.55], rootMargin: "-72px 0px 0px 0px" },
    );
    observer.observe(target.current!);
    update();
    visibility();
    document.addEventListener("visibilitychange", visibility);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", update);
    };
  }, [target]);
  return { active: visible && pageActive, reduced };
}

export function PlaybackDial({
  className,
  label,
  toggle,
  enabled,
  playing,
  duration,
  cycle,
}: {
  className: string;
  label: string;
  toggle: () => void;
  enabled: boolean;
  playing: boolean;
  duration: number;
  cycle: string;
}) {
  return (
    <button
      type="button"
      className={"playback-dial " + className}
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <svg
        className="time-ring"
        width="38"
        height="38"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="20" cy="20" r="18" stroke="currentColor" opacity=".22" />
        {playing && (
          <circle
            key={cycle}
            className="tour-elapsed"
            cx="20"
            cy="20"
            r="18"
            stroke="var(--dial-accent, var(--ice))"
            strokeWidth="1.8"
            pathLength="1"
            strokeLinecap="round"
            style={{ animationDuration: duration + "ms" }}
          />
        )}
      </svg>
      {enabled ? (
        <Pause size={15} strokeWidth={2.6} fill="currentColor" />
      ) : (
        <Play size={15} strokeWidth={1.7} fill="currentColor" />
      )}
    </button>
  );
}
