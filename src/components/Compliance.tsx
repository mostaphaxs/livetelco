"use client";

import Image from "next/image";
import Signal from "./Signal";
import { useInView } from "@/lib/motion";
import { draw, fade, q, signal, timeline } from "@/lib/reveal";

// as on livetelco.com: what each site comes with, and the stamp it carries
const ROWS = [
  { label: "Land", title: "Owned or on long-term lease", note: "Title checked, held by a LiveTelco local entity", stamp: "Secured" },
  { label: "Zoning", title: "Zoned for RF and satellite use", note: "Industrial land, clear horizon, no interference", stamp: "Approved" },
  { label: "Authorities", title: "Local approvals in place", note: "Permits, aviation, environment, civil defence", stamp: "Approved" },
  { label: "Licence", title: "Site licence in place", note: "Ready for operators to install", stamp: "Licensed" },
];

export default function Compliance() {
  // the approvals are granted one by one, left to right: the signal runs along the track
  // and each tick draws itself as it passes
  const ref = useInView<HTMLElement>(
    (el) => {
      const tl = timeline();
      signal(tl, el, 0);
      fade(tl, q(el, '[data-anim="fade"]'), 250);
      const track = q(el, '[data-anim="track"]');
      if (track.length)
        tl.add(track, { opacity: [0, 1], duration: 1 }, 650).add(track, { scaleX: [0, 1], duration: 1300, ease: "inOutQuad" }, 650);
      fade(tl, q(el, '[data-anim="row"]'), 650, 320);
      draw(tl, q(el, '[data-anim="draw"]'), 760, 320);
      return () => tl.revert();
    },
  );

  return (
    <section ref={ref} id="compliance" className="tone-green relative sec" data-bg-from="deepblue">
      <Signal />
      <div className="container-x">
        {/* opens on the statement itself, large, with the proof beside it */}
        <div className="grid items-end gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <div>
            <p data-anim="fade" className="eyebrow">
              Every LiveTelco teleport
            </p>
            <h2 data-anim="fade" className="h-section mt-4 max-w-[16ch] text-[clamp(2rem,4.2vw,3.4rem)]">
              Licensed. Approved. Zoned for satellite.
            </h2>
          </div>
          <div>
            <p data-anim="fade" className="lead max-w-md">
              Each site comes with its licence, the approvals of the local authorities and zoning that allows RF and
              satellite operations. Operators install on land that is ready, not on a promise.
            </p>
            <p data-anim="fade" className="mt-4 flex items-center gap-2 font-display text-lg font-semibold text-heading">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="11" fill="var(--tone)" />
                <path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              No bad surprises.
            </p>
            {/* the ISO 27001 badge, shown large on its own dark tile */}
            <div data-anim="fade" className="mt-6 inline-flex items-center gap-4 rounded-xl border border-[color-mix(in_srgb,var(--tone)_45%,transparent)] bg-[color-mix(in_srgb,var(--tone)_16%,transparent)] p-2.5 pr-5">
              <span className="grid h-20 w-20 shrink-0 place-items-center rounded-lg bg-[#0b1626]">
                <Image src="/media/iso-27001-white.png" alt="ISO/IEC 27001:2022 certified" width={240} height={240} className="h-16 w-16" />
              </span>
              <span className="text-sm">
                <span className="block font-semibold text-heading">ISO/IEC 27001:2022</span>
                <span className="text-muted">Certified for the second year, by MQA Certification UK</span>
              </span>
            </div>
          </div>
        </div>

        {/* the four approvals on one track */}
        <ol className="relative mt-14 grid gap-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-8">
          <span aria-hidden="true" className="absolute inset-x-0 top-[11px] hidden h-px bg-line lg:block" />
          <span
            aria-hidden="true"
            data-anim="track"
            className="absolute inset-x-0 top-[11px] hidden h-px origin-left bg-green/60 lg:block"
          />
          {ROWS.map((r) => (
            <li key={r.title} data-anim="row" className="relative">
              {/* covers the track only inside the circle, so the line meets the tick on both sides */}
              <span className="relative inline-block rounded-full bg-[var(--bg)] align-top leading-none">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  data-anim="draw"
                  className="text-green"
                >
                  <circle cx="12" cy="12" r="11.2" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.5" />
                  <path d="M7.5 12.5l3 3 6-6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink">{r.label}</div>
              <div className="mt-1.5 text-lg font-semibold tracking-[-0.011em] text-heading">{r.title}</div>
              <div className="mt-1 text-sm text-muted">{r.note}</div>
              {/* the approval stamp */}
              <span className="mt-4 inline-block -rotate-3 rounded-md border-2 border-accent-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-accent-ink">
                {r.stamp}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
