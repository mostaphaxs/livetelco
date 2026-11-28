"use client";

import { useEffect, useRef, useState } from "react";
import LoopVideo from "./LoopVideo";
import Signal from "./Signal";
import { useInView } from "@/lib/motion";
import { develop, fade, grow, q, signal, timeline, wipe } from "@/lib/reveal";

// Illustrations are stills and clips from the LiveTelco film.
const STEPS = [
  {
    t: "Gate and fence",
    d: "Anti-climb fence, electronic gate and lighting around every plot.",
  },
  {
    t: "CCTV 24/7",
    d: "Night-vision cameras watched from our NOC. Every entry is logged.",
  },
  { t: "Your antennas", d: "Installed on prepared pads with a clear horizon." },
  {
    t: "Shelter and power",
    d: "Racks, cooling, grid feed and backup generator.",
  },
  {
    t: "Fibre to any carrier",
    d: "Carrier-neutral, with redundant Tier 1 links.",
  },
];

const CHECKS = [
  "Anti-climb fence and electronic gate",
  "24/7 IP CCTV with night vision",
  "Intrusion alerts to the NOC",
  "Full access log and audit trail",
];

export default function HowItWorks() {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  const togglePause = () => {
    const v = video.current;
    if (!v) return;
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    if (pausedRef.current) v.pause();
    else v.play().catch(() => {});
  };

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    // starts (and so starts downloading) only once the film is on screen
    let onScreen = false;
    const tryPlay = () => onScreen && !pausedRef.current && v.paused && v.play().catch(() => {});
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
  }, []);

  // the signal crosses the illustration from left to right, then the five steps
  // light up in order like a progress line
  const ref = useInView<HTMLElement>(
    (el) => {
      const tl = timeline();
      signal(tl, el, 0);
      fade(tl, q(el, '[data-anim="fade"]'), 250);
      wipe(tl, q(el, '[data-anim="wipe"]'), 600, 0, 1500);
      grow(tl, q(el, '[data-anim="grow"]'), 1700, 260);
      fade(tl, q(el, '[data-anim="step"]'), 1800, 260);
      return () => tl.revert();
    },
  );
  // the two photos develop when they come into view
  const cardsRef = useInView<HTMLDivElement>(
    (el) => {
      const tl = timeline();
      fade(tl, q(el, '[data-anim="card"]'), 0, 150);
      develop(tl, q(el, '[data-anim="develop"]'), 100, 180);
      return () => tl.revert();
    },
  );

  return (
    <section ref={ref} id="how" className="dark tone-deepblue relative sec" data-bg-from="pink">
      <Signal />
      <div className="container-x">
        <div className="grid items-end gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p data-anim="fade" className="eyebrow">
              How it works
            </p>
            <h2 data-anim="fade" className="h-section mt-4">
              You bring the antennas. We run everything around them.
            </h2>
          </div>
          <p data-anim="fade" className="lead max-w-md lg:justify-self-end">
            Land, licence, fence, power, shelter, fibre and the people on site
            are already in place, and operated by LiveTelco.
          </p>
        </div>

        <div data-anim="wipe" className="frame relative mx-auto mt-12 aspect-[16/9] w-full max-w-[min(1180px,calc((100svh-180px)*16/9))] overflow-hidden bg-[#0b1220]">
          <video
            ref={video}
            src="/media/how/how-it-works.mp4"
            poster="/media/how/how-it-works.webp"
            muted
            loop
            playsInline
            preload="none"
            aria-label="Animation: a teleport is built in five steps: gate and fence, CCTV watched from the NOC, your antennas linked to a satellite, shelter with grid and backup power, and fibre to two carriers"
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={togglePause}
            aria-label={paused ? "Play the teleport walkthrough animation" : "Pause the teleport walkthrough animation"}
            className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-[#05090f]/75 text-white backdrop-blur transition-colors hover:border-white/60 hover:bg-[#05090f]/90"
          >
            {paused ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="ml-0.5">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
              </svg>
            )}
          </button>
        </div>

        <ol className="mx-auto mt-10 grid max-w-[min(1180px,calc((100svh-180px)*16/9))] gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((s, i) => (
            <li key={s.t} className="relative border-t border-line pt-4">
              <span
                data-anim="grow"
                aria-hidden="true"
                className="absolute inset-x-0 -top-px h-px bg-accent"
              />
              <div data-anim="step">
                <div className="text-sm font-semibold text-accent-ink tabular-nums">
                  0{i + 1}
                </div>
                <div className="mt-1.5 font-display font-semibold text-heading">
                  {s.t}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>

        <div ref={cardsRef} className="mt-20 grid gap-6 lg:grid-cols-2">
          <article data-anim="card" className="card overflow-hidden">
            <div data-anim="develop" className="relative bg-[#0b1220]">
              <div className="relative aspect-[16/10]">
                <LoopVideo
                  src="/media/how/teleport.mp4"
                  poster="/media/how/teleport.webp"
                  label="Animation: a finished teleport on its owned plot, the on-site team walking between gate, shelter and antennas, and the power SLA filling to 99.5%"
                />
              </div>
            </div>
            <div className="p-7 sm:p-8">
              <h3 className="font-display text-xl font-semibold">
                Our teleports. Your colocation.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Every plot is owned by LiveTelco or held on a long-term lease —
                shared or dedicated, with land, power, security and on-site
                teams.
              </p>
              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5">
                {[
                  ["14", "locations"],
                  ["99.5%", "power SLA"],
                  ["Neutral", "any carrier"],
                ].map(([v, k]) => (
                  <div key={k} className="flex flex-col">
                    {/* term = label, description = value; the value is shown first */}
                    <dt className="order-2 text-xs text-muted">{k}</dt>
                    <dd className="order-1 font-display text-lg font-semibold text-heading">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>

          <article data-anim="card" className="card overflow-hidden">
            <div data-anim="develop" className="bg-[#0b1220]">
              <div className="relative aspect-[16/10]">
                <LoopVideo
                  src="/media/how/security-ops.mp4"
                  poster="/media/how/security-ops.webp"
                  label="Animation: a badge opens the electronic gate, night-vision cameras sweep the site, an intrusion on the fence alerts the NOC and is written to the audit trail"
                />
              </div>
            </div>
            <div className="p-7 sm:p-8">
              <h3 className="font-display text-xl font-semibold">Security comes first.</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                A security assessment before every site. Standard with automated
                access control, or Premium with 24/7 guards.
              </p>
              <ul className="mt-6 grid gap-2.5 border-t border-line pt-5 text-sm sm:grid-cols-2">
                {CHECKS.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-ink">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-[var(--tone,var(--green))]"
                    >
                      <path
                        d="M5 12.5l4.5 4.5L19 7.5"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
