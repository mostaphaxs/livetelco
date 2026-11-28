"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A short, silent explainer clip that loops in place of a still image.
 * It plays only while it is on screen, shows its poster until the first frame is ready,
 * and has a pause button (WCAG 2.2.2: moving content over 5 s needs a way to stop it).
 * The clips are content, not decoration, so they also play with "reduce motion" on.
 */
export default function LoopVideo({
  src,
  poster,
  label,
  fit = "cover",
  className = "",
}: {
  src: string;
  poster: string;
  /** what the clip shows, for screen readers */
  label: string;
  fit?: "cover" | "contain";
  className?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  // the file is only requested once the clip comes near the screen (the poster shows until then)
  const [near, setNear] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    const v = video.current;
    if (!v || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, [near]);

  useEffect(() => {
    const v = video.current;
    if (!v || !near) return;
    v.muted = true; // React does not reflect `muted` as an attribute; autoplay needs the property
    let onScreen = false;
    const tryPlay = () => {
      if (onScreen && !pausedRef.current && v.paused) v.play().catch(() => {});
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) tryPlay();
      else v.pause();
    });
    io.observe(v);
    v.addEventListener("canplay", tryPlay);
    return () => {
      io.disconnect();
      v.removeEventListener("canplay", tryPlay);
    };
  }, [near]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    if (pausedRef.current) v.pause();
    else v.play().catch(() => {});
  };

  return (
    <div className={`absolute inset-0 ${className}`}>
      <video
        ref={video}
        src={near ? src : undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        className={`h-full w-full ${fit === "contain" ? "object-contain" : "object-cover"}`}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={paused ? `Play: ${label}` : `Pause: ${label}`}
        className="absolute bottom-2.5 right-2.5 z-10 grid h-8 w-8 place-items-center rounded-full border border-white/25 bg-[#05090f]/70 text-white backdrop-blur transition-colors hover:border-white/60 hover:bg-[#05090f]/90"
      >
        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={paused ? "ml-0.5" : ""}>
          <path d={paused ? "M8 5.5v13l11-6.5z" : "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"} />
        </svg>
      </button>
    </div>
  );
}
