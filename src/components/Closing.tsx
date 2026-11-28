"use client";

import Image from "next/image";
import Logo from "./Logo";
import Signal from "./Signal";
import CountryLink from "./CountryLink";
import { SITES } from "@/lib/locations";
import { useInView } from "@/lib/motion";
import { useSpotlight } from "@/lib/spotlight";
import { develop, fade, power, q, signal, timeline } from "@/lib/reveal";

// the three latest posts, as on livetelco.com (photos in public/news)
const NEWS = [
  {
    date: "2026-11-17",
    href: "https://www.linkedin.com/feed/update/urn:li:activity:7528404232115351553/",
    country: "Nigeria",
    title: "Abuja teleport is officially live",
    body: "Our new teleport facility in Abuja is built, powered and ready to connect Nigeria to the world, and we are welcoming our first customer.",
    img: "/news/abuja.png",
    cta: "Watch the video",
  },
  {
    date: "2026-10-30",
    href: "https://www.linkedin.com/feed/update/urn:li:activity:7521972387437764608/",
    country: null,
    title: "ISO/IEC 27001 renewed for a 2nd year",
    body: "For the second consecutive year, LIVE TELCO has passed its ISO/IEC 27001:2022 certification audit, independently certified by MQA Certification UK Ltd.",
    img: "/news/iso-27001.png",
    cta: "Read more",
  },
  {
    date: "2026-09-22",
    href: "https://www.linkedin.com/posts/yves-nahas-live-telco_back-from-egypt-meeting-with-our-colleagues-ugcPost-7508232598830280704-pPDM/",
    country: "Egypt",
    title: "LiveTelco Egypt: one year in operation",
    body: "Back from Egypt after meetings with the local team, suppliers, customers, partners and government officials. LiveTelco Egypt has now been in operation for a year.",
    img: "/news/egypt.png",
    cta: "Read more",
  },
];

// news dates: ISO in the data, formatted for display (UTC, so server and browser agree)
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// footer quick links, as on livetelco.com (two columns)
const SITE = "https://livetelco.com";
const QUICK_LINKS: [string, string][][] = [
  [
    ["Home", "/"],
    ["Services", `${SITE}/services/`],
    ["Our Teleports", `${SITE}/teleports/`],
    ["How we work", `${SITE}/development/`],
    ["References", `${SITE}/references/`],
    ["Contact", `${SITE}/contact/`],
    ["Code of Conduct", `${SITE}/code-of-conduct/`],
  ],
  [
    ["About Us", `${SITE}/about/`],
    ["Security", `${SITE}/security/`],
    ["Microwave", `${SITE}/microwave/`],
    ["Resellers", `${SITE}/resellers/`],
    ["Careers", `${SITE}/careers/`],
    ["Client Portal", `${SITE}/portal/`],
  ],
];

export default function Closing() {
  const spot = useSpotlight<HTMLDivElement>();
  // news: the photos develop, from blurred and grey to sharp and in colour
  const newsRef = useInView<HTMLElement>(
    (el) => {
      const tl = timeline();
      signal(tl, el, 0);
      fade(tl, q(el, '[data-anim="fade"]'), 250);
      fade(tl, q(el, '[data-anim="card"]'), 500, 150);
      develop(tl, q(el, '[data-anim="develop"]'), 550, 150);
      return () => tl.revert();
    },
  );
  // contact: the block opens from a line of light, like a link coming up
  const ctaRef = useInView<HTMLDivElement>(
    (el) => {
      const tl = timeline();
      power(tl, q(el, '[data-anim="power"]'), 0);
      fade(tl, q(el, '[data-anim="cta"]'), 600, 120);
      return () => tl.revert();
    },
  );

  return (
    <>
      <section ref={newsRef} id="news" className="tone-sun relative sec">
        <Signal />
        <div className="container-x">
          {/* heading on the left, the three posts beside it */}
          <div className="grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14">
          <div>
            <p data-anim="fade" className="eyebrow">
              News
            </p>
            <h2 data-anim="fade" className="h-section mt-4">
              Latest from LiveTelco
            </h2>
            <a href={`${SITE}/references/`} data-anim="fade" className="link mt-5 inline-block text-sm">
              All news and references
            </a>
          </div>
          <div ref={spot} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {NEWS.map((n) => (
              <article
                key={n.title}
                data-anim="card"
                className="card card-hover spot group relative flex flex-col overflow-hidden has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-[var(--accent-ink)]"
              >
                <div
                  data-anim="develop"
                  className="relative aspect-[2/1] overflow-hidden bg-[#0b1220]"
                >
                  <Image
                    src={n.img}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <span className="rounded-full bg-[#0a66c2]/12 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0a5aa8]">
                      LinkedIn
                    </span>
                    <time dateTime={n.date}>{dateFmt.format(new Date(n.date))}</time>
                    {/* a country we are in shows that country on the globe */}
                    {n.country && SITES.some((s) => s.country === n.country) && (
                      <CountryLink country={n.country} className="font-semibold text-accent-ink" />
                    )}
                  </div>
                  <h3 className="mt-2.5 text-base font-semibold leading-snug">
                    {/* the whole card is clickable through this link (after:inset-0) */}
                    <a href={n.href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
                      {n.title}
                    </a>
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">
                    {n.body}
                  </p>
                  <span aria-hidden="true" className="link mt-auto pt-3.5 text-sm group-hover:underline group-hover:underline-offset-4">
                    {n.cta}
                  </span>
                </div>
              </article>
            ))}
          </div>
          </div>
        </div>
      </section>

      <section id="quote" className="tone-sun pb-24">
        <div ref={ctaRef} className="container-x">
          <div
            data-anim="power"
            className="dark relative isolate flex min-h-[520px] items-end overflow-hidden rounded-[var(--radius)] !bg-[#03060b] px-8 py-12 sm:px-14 sm:py-16 lg:min-h-[500px] lg:items-center"
          >
            {/* the Earth's edge at sunrise, photographed from the International Space Station
                above southern France (NASA, iss074e0494675, public domain) */}
            <Image
              src="/media/earth-orbit-v1.webp"
              alt=""
              fill
              sizes="(min-width: 1920px) 1728px, 100vw"
              className="-z-10 object-cover object-[38%_50%] lg:object-center"
            />
            {/* space stays dark behind the words: from the left on wide screens, from below on phones */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#03060b_0%,rgba(3,6,11,.85)_45%,rgba(3,6,11,.1)_80%)] lg:bg-[linear-gradient(90deg,rgba(3,6,11,.92)_0%,rgba(3,6,11,.6)_30%,transparent_52%)]"
            />
            <span className="absolute bottom-3 right-4 text-[10px] text-white/45">
              Photo: NASA
            </span>
            <div className="max-w-xl">
              <h2 data-anim="cta" className="h-section text-[clamp(2.1rem,4vw,3.4rem)]">
                Looking for a ground station site?
              </h2>
              <p data-anim="cta" className="lead mt-5 text-[#c3cddb]">
                Share your target countries and requirements. We reply with
                available teleports, site documentation, timelines and a
                proposal.
              </p>
              <div data-anim="cta" className="mt-8 flex flex-wrap gap-3">
                <a href="mailto:contact@livetelco.com" className="btn btn-primary">
                  Get a quote
                </a>
                <a href="https://wa.me/971561779548" className="btn btn-ghost bg-[#03060b]/40 backdrop-blur-sm">
                  WhatsApp us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="dark">
        <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex flex-wrap items-center gap-5">
              <Logo />
              {/* trust: the ISO badge, named, next to the logo */}
              <span className="flex items-center gap-2.5 sm:border-l sm:border-white/15 sm:pl-5">
                <Image
                  src="/media/iso-27001-white.png"
                  alt="ISO/IEC 27001:2022 certified"
                  width={240}
                  height={240}
                  className="h-12 w-12"
                />
                <span className="text-xs leading-snug text-muted">
                  <span className="block font-semibold text-white">ISO/IEC 27001:2022</span>
                  Certified for the second year
                </span>
              </span>
            </div>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-muted">
              <strong className="font-semibold text-white">Who we serve:</strong> Mainly LEO constellations, and also GEO
              and MEO operators, broadcasters and any operator needing an in-country ground station.
            </p>
            <p className="mt-6 max-w-xs text-sm font-semibold leading-relaxed text-white">
              Building 029 – Office 089, SRTIP, Sharjah, United Arab Emirates
            </p>
            <div className="mt-4 space-y-1.5 text-sm">
              <a className="block text-muted hover:text-white" href="mailto:contact@livetelco.com">
                contact@livetelco.com
              </a>
              <a className="block text-muted hover:text-white" href="tel:+97145146792">
                +971 4 514 6792
              </a>
              <a className="block text-muted hover:text-white" href="https://wa.me/971561779548">
                WhatsApp +971 56 177 9548
              </a>
            </div>
          </div>
          <nav aria-label="Quick links" className="text-sm">
            <div className="font-semibold text-white">Quick links</div>
            <div className="mt-4 grid grid-cols-2 gap-x-8">
              {QUICK_LINKS.map((col, c) => (
                <ul key={c} className="space-y-2.5">
                  {col.map(([label, href]) => (
                    <li key={label}>
                      <a href={href} className="text-muted transition-colors hover:text-white">
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </nav>
        </div>
        <div className="container-x border-t border-line py-6 text-xs text-muted">Copyright © 2026 LiveTelco</div>
      </footer>
    </>
  );
}
