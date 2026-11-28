"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Globe from "./globe/Globe";
import type { GlobeRegion } from "./globe/GlobeCanvas";
import Signal from "./Signal";
import { COUNTRY_EVENT } from "./CountryLink";
import { prefersReducedMotion, useInView } from "@/lib/motion";
import { fade, q, signal, timeline } from "@/lib/reveal";
import { useNow } from "@/lib/useNow";
import { KIND_META, SITES, siteLocalTime, type Site } from "@/lib/locations";

/*
  The network as a guided tour. The section is tall; its content stays pinned while the
  visitor scrolls through it, and each part of the scroll is one stop: the globe flies to a
  region, its sites light up (planned ones included) and the card on the right lists them.
  It opens on the whole network, with every live site linked to the HQ, then visits each region.
  Any site in the card can be clicked: the globe flies to it and holds there until the next stop.
*/
interface Stop {
  name: string;
  globe: GlobeRegion;
}
const STOPS: Stop[] = [
  { name: "The whole network", globe: { id: "all", lat: 22, lon: 22, zoom: 1.12, countries: null, arcs: true } },
  { name: "The Gulf", globe: { id: "gulf", lat: 25, lon: 50, zoom: 0.84, countries: ["Saudi Arabia", "UAE", "Pakistan"] } },
  {
    name: "Eastern Mediterranean & Europe",
    globe: { id: "med", lat: 44, lon: 22, zoom: 0.92, countries: ["Cyprus", "Lebanon", "Croatia", "Norway"] },
  },
  { name: "North Africa", globe: { id: "north", lat: 29, lon: 15, zoom: 0.86, countries: ["Egypt", "Morocco"] } },
  { name: "West Africa", globe: { id: "west", lat: 10, lon: -5, zoom: 0.84, countries: ["Nigeria", "Ghana", "Senegal"] } },
  { name: "East & Central Africa", globe: { id: "east", lat: -4, lon: 27, zoom: 0.86, countries: ["Tanzania", "DR Congo"] } },
];

const LIVE = SITES.filter((s) => s.kind !== "future");
const LIVE_COUNTRIES = new Set(LIVE.map((s) => s.country)).size;
const PLANNED = SITES.length - LIVE.length;

const STATUS: Record<Site["kind"], string> = { teleport: "Teleport", tower: "Tower", future: "Planned" };

export default function Network() {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  // three.js and the Earth textures load only when the visitor scrolls near the section
  const [near, setNear] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const now = useNow(60_000);
  const stop = STOPS[active];
  // a new stop drops the site picked on the previous one
  const [pickedFor, setPickedFor] = useState(active);
  if (pickedFor !== active) {
    setPickedFor(active);
    setPicked(null);
  }

  useEffect(() => {
    const el = trackRef.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "1200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // the globe's stage starts just under the heading, and on phones ends just above the card,
  // so the words never sit on top of the Earth (measured, so it holds however the heading wraps)
  useEffect(() => {
    const panel = panelRef.current;
    const stage = stageRef.current;
    const head = headRef.current;
    const card = cardRef.current;
    if (!panel || !stage || !head || !card) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const place = () => {
      const p = panel.getBoundingClientRect();
      stage.style.top = `${Math.round(head.getBoundingClientRect().bottom - p.top + (wide.matches ? 4 : 0))}px`;
      stage.style.bottom = wide.matches ? "0px" : `${Math.round(p.bottom - card.getBoundingClientRect().top + 4)}px`;
    };
    const ro = new ResizeObserver(place);
    [panel, head, card].forEach((el) => ro.observe(el));
    wide.addEventListener("change", place);
    place();
    return () => {
      ro.disconnect();
      wide.removeEventListener("change", place);
    };
  }, []);

  // where the visitor is inside the tall track decides which stop is on show
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(Math.max(-r.top / span, 0), 0.9999) : 0;
      setActive(Math.floor(p * STOPS.length));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // scroll to the middle of a stop (from the stop list, or a country named elsewhere on the page)
  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    window.scrollTo({
      top: window.scrollY + r.top + (span * (i + 0.5)) / STOPS.length,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };
  const goToRef = useRef(goTo);
  goToRef.current = goTo;

  // a country named elsewhere on the page (news…) was clicked: go to its region's stop
  useEffect(() => {
    const onCountry = (e: Event) => {
      const country = (e as CustomEvent<string>).detail;
      const i = STOPS.findIndex((s) => s.globe.countries?.includes(country));
      if (i < 0) return;
      // after the link's own jump to #network
      requestAnimationFrame(() => requestAnimationFrame(() => goToRef.current(i)));
    };
    window.addEventListener(COUNTRY_EVENT, onCountry);
    return () => window.removeEventListener(COUNTRY_EVENT, onCountry);
  }, []);

  // the region's countries, each with its sites (live first) and local time
  const countries = useMemo(() => {
    const list = stop.globe.countries;
    if (!list) return [];
    return list
      .map((c) => ({
        country: c,
        sites: SITES.filter((s) => s.country === c).sort((a, b) => Number(a.kind === "future") - Number(b.kind === "future")),
      }))
      .filter((c) => c.sites.length);
  }, [stop]);
  const regionLive = countries.reduce((n, c) => n + c.sites.filter((s) => s.kind !== "future").length, 0);
  const regionPlanned = countries.reduce((n, c) => n + c.sites.filter((s) => s.kind === "future").length, 0);

  const ref = useInView<HTMLElement>((el) => {
    const tl = timeline();
    signal(tl, el, 0);
    fade(tl, q(el, '[data-anim="fade"]'), 250);
    return () => tl.revert();
  });

  return (
    <section ref={ref} id="network" className="dark relative overflow-x-clip pt-[clamp(56px,6vw,96px)]" data-bg-from="green">
      <Signal />
      {/* the tall track: one stretch of scroll per stop */}
      <div ref={trackRef} style={{ height: `calc(100svh + ${STOPS.length * 60}svh)` }}>
        <div ref={panelRef} className="sticky top-[72px] h-[calc(100svh-72px)]">
          {/* the globe's stage: the whole left side of the section (the top half on phones), with soft
              edges, so the globe has room to zoom into a region without being clipped by a box */}
          <div ref={stageRef} className="globe-stage absolute inset-x-0 top-[120px] bottom-[50%] lg:right-[calc(448px+clamp(20px,5vw,96px))]">
            {!ready && <GlobeLoader />}
            <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
              {near && <Globe onReady={() => setReady(true)} region={stop.globe} focusCity={picked} />}
            </div>
          </div>

          {/* the words sit above the globe; only the controls catch the pointer, so the globe stays draggable */}
          <div className="pointer-events-none container-x relative z-10 flex h-full flex-col justify-between gap-4 py-4 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-center lg:gap-12 lg:py-8">
            {/* left: the heading, on a soft fade of the section colour so it reads over the Earth */}
            <div ref={headRef} className="relative self-start">
              <div className="relative max-w-md lg:max-w-2xl">
                <h2 data-anim="fade" className="h-section text-[clamp(1.6rem,3vw,2.8rem)] [text-shadow:0_2px_24px_rgba(5,9,15,.9)]">
                  {LIVE.length} locations in {LIVE_COUNTRIES} countries.{" "}
                  <span className="text-[#8d9bb0]">{PLANNED} more on the way.</span>
                </h2>
                <p data-anim="fade" className="mt-3 hidden max-w-sm text-sm text-muted lg:block">
                  Scroll through the regions, or drag the globe. Every plot is owned by LiveTelco or held on a long-term lease.
                </p>
              </div>
            </div>

            {/* right: where we are in the tour, and the region on show */}
            <div ref={cardRef} className="pointer-events-auto relative min-h-0 max-h-[46%] lg:max-h-full">
              <ol className="mb-4 hidden gap-1 lg:grid" aria-label="Regions">
                {STOPS.map((s, i) => (
                  <li key={s.globe.id}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={i === active ? "step" : undefined}
                      className={`group flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
                        i === active ? "text-white" : "text-muted hover:text-white"
                      }`}
                    >
                      <span
                        className={`h-px transition-all duration-500 ${i === active ? "w-8 bg-[#07b6ff]" : "w-4 bg-white/25 group-hover:bg-white/50"}`}
                      />
                      {s.name}
                    </button>
                  </li>
                ))}
              </ol>
              {/* phones: a row of dots instead of the list */}
              <div className="mb-3 flex items-center gap-1.5 lg:hidden" aria-hidden="true">
                {STOPS.map((s, i) => (
                  <span key={s.globe.id} className={`h-1 rounded-full transition-all duration-500 ${i === active ? "w-6 bg-[#07b6ff]" : "w-2 bg-white/25"}`} />
                ))}
              </div>

              <div key={stop.globe.id} className="glass pf-rise max-h-full overflow-y-auto rounded-2xl p-5 sm:p-6" aria-live="polite">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3fc5ff]">
                  {active + 1} / {STOPS.length}
                </div>
                <h3 className="mt-1.5 font-display text-xl font-semibold text-white sm:text-2xl">{stop.name}</h3>

                {stop.globe.countries ? (
                  <>
                    <p className="mt-1 text-sm text-muted">
                      {regionLive > 0 && (
                        <>
                          <span className="font-semibold text-white">{regionLive}</span> live
                        </>
                      )}
                      {regionLive > 0 && regionPlanned > 0 && " · "}
                      {regionPlanned > 0 && (
                        <>
                          <span className="font-semibold text-white">{regionPlanned}</span> planned
                        </>
                      )}
                    </p>
                    <ul className="mt-4 divide-y divide-white/10 border-t border-white/10">
                      {countries.map(({ country, sites }) => {
                        const t = now ? siteLocalTime(country, now) : null;
                        return (
                          <li key={country} className="py-3">
                            <div className="flex items-baseline justify-between gap-3">
                              <span className="text-sm font-semibold text-white">{country}</span>
                              <span className="text-xs tabular-nums text-muted">
                                {t ? (
                                  <>
                                    {t.time} <span className="opacity-70">{t.offset}</span>
                                  </>
                                ) : (
                                  "–"
                                )}
                              </span>
                            </div>
                            <ul className="mt-2 flex flex-wrap gap-1.5">
                              {sites.map((s) => (
                                <li key={s.city}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      // cleared first, so picking the same site again flies back to it
                                      setPicked(null);
                                      requestAnimationFrame(() => setPicked(s.city));
                                    }}
                                    aria-pressed={picked === s.city}
                                    title={`Show ${s.city} on the globe (${STATUS[s.kind]})`}
                                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors ${
                                      picked === s.city
                                        ? "border-[#07b6ff] bg-[#07b6ff]/20 text-white"
                                        : s.kind === "future"
                                          ? "border-dashed border-white/20 text-[#b9d6ff] hover:border-white/50 hover:text-white"
                                          : "border-white/15 text-[#dbe3ee] hover:border-white/50 hover:text-white"
                                    }`}
                                  >
                                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: KIND_META[s.kind].color }} />
                                    {s.city}
                                    <span className="sr-only">({STATUS[s.kind]})</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                ) : (
                  <>
                    <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
                      {[
                        [LIVE.length, "live sites"],
                        [LIVE_COUNTRIES, "countries"],
                        [PLANNED, "planned"],
                      ].map(([v, k]) => (
                        <div key={k} className="flex flex-col">
                          <dt className="order-2 text-xs text-muted">{k}</dt>
                          <dd className="order-1 font-display text-2xl font-semibold text-white tabular-nums">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-4 text-sm leading-relaxed text-muted">
                      Every live site is linked back to LiveTelco in Sharjah, and watched 24/7 from our NOC.
                    </p>
                    <a href="#quote" className="btn btn-primary mt-5">
                      Check site availability
                    </a>
                    <p className="mt-4 text-xs text-muted">Scroll on to visit each region and its sites.</p>
                  </>
                )}

                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 pt-3 text-xs text-muted">
                  {(["teleport", "tower", "future"] as const).map((k) => (
                    <li key={k} className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: KIND_META[k].color }} />
                      {KIND_META[k].label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** While three.js and the textures load: the globe's outline, with the signal sweeping round it. */
function GlobeLoader() {
  return (
    <div className="absolute inset-0 grid place-items-center" role="status">
      <svg viewBox="0 0 200 200" className="absolute inset-[6%] h-[88%] w-[88%]" aria-hidden="true">
        <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="0.6" />
        <ellipse cx="100" cy="100" rx="92" ry="34" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="0.5" />
        <ellipse cx="100" cy="100" rx="34" ry="92" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="0.5" />
        <g className="origin-center animate-[spin_1.8s_linear_infinite] motion-reduce:animate-none" style={{ transformBox: "view-box" }}>
          <circle cx="100" cy="100" r="92" fill="none" stroke="#07b6ff" strokeWidth="1" strokeLinecap="round" strokeDasharray="70 508" />
        </g>
      </svg>
      <span className="text-xs text-muted">Loading the globe…</span>
    </div>
  );
}
