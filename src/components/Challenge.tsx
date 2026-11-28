"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Cable,
  CalendarRange,
  Clock,
  FileCheck2,
  MapPin,
  SatelliteDish,
  ShieldCheck,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Signal from "./Signal";
import { useInView } from "@/lib/motion";
import { fade, q, scan, signal, timeline } from "@/lib/reveal";

// Building your own gateway vs. colocating at a LiveTelco teleport. Each row opens to show what it
// involves; the LiveTelco facts are the ones published on livetelco.com.
type Row = { topic: string; diy: string; lt: string; diyMore?: string[]; ltMore?: string[] };
const ROWS: Row[] = [
  {
    topic: "Land",
    diy: "Search, negotiate and buy in each country",
    lt: "Owned or on long-term lease by LiveTelco",
    diyMore: ["Find a plot with a clear horizon and no interference", "Check the title and negotiate with the owners", "Set up a local company to hold it"],
    ltMore: ["Title checked, held by a LiveTelco local entity", "Industrial land, clear horizon, no interference", "LiveTelco acquires the land when a new country is needed"],
  },
  {
    topic: "Licences & zoning",
    diy: "Local permits, RF studies, aviation and environment approvals",
    lt: "Already in place for every site",
    diyMore: ["RF studies for the site", "Aviation, environment and civil-defence approvals", "Zoning that allows RF and satellite operations"],
    ltMore: ["Site licence in place, ready for operators to install", "Local approvals in place: permits, aviation, environment, civil defence", "Zoned for RF and satellite use", "Frequency coordination between operators managed by LiveTelco"],
  },
  {
    topic: "Power",
    diy: "Grid connection and backup to design and build",
    lt: "500 kVA+ with a 99.5% SLA",
    diyMore: ["Apply for a grid connection with the utility", "Design and build backup generation", "Run, fuel and maintain it yourself"],
    ltMore: ["500 kVA and above", "Backup power with 99.5% SLA availability, on demand", "Watched 24/7 from the NOC"],
  },
  {
    topic: "Connectivity",
    diy: "Negotiate fibre routes with local carriers",
    lt: "100G+ fibre, Tier 1 redundancy, carrier-neutral",
    diyMore: ["Find the carriers present near the site", "Negotiate and build the fibre routes", "Arrange route redundancy yourself"],
    ltMore: ["100G+ fibre with redundant Tier 1 links", "Carrier-neutral: you choose your carrier", "On request: long-distance microwave, fibre backhaul and IP transit"],
  },
  {
    topic: "Security & operations",
    diy: "Hire guards, install CCTV, staff a local team",
    lt: "Fence, CCTV, 24/7 NOC and on-site teams included",
    diyMore: ["Build the perimeter and access control", "Install and watch CCTV", "Hire, train and manage guards and a local team"],
    ltMore: ["Standard: automated access control, CCTV and NOC monitoring", "Premium: 24/7 guards", "Every entry logged, intrusion alerts to the NOC", "A security assessment before every site"],
  },
  {
    topic: "Local presence",
    diy: "Set up an entity and a team in every country",
    lt: "Local entities and local teams, country by country",
    diyMore: ["Register a company in each country", "Recruit and keep local staff", "Build relations with the authorities"],
    ltMore: ["Local entities and local teams", "Local-language relations with the authorities"],
  },
  {
    topic: "Antenna work",
    diy: "Fly your own engineers to every site",
    lt: "Our teams install and maintain antennas on request",
    diyMore: ["Travel for every installation", "Travel again for every fault"],
    ltMore: ["Teams trained by and acting under the guidance of each operator", "Installation and maintenance on demand", "You keep full control of your antennas and network"],
  },
  {
    topic: "Certification",
    diy: "Build and certify your own security management",
    lt: "ISO/IEC 27001:2022 certified",
    diyMore: ["Write the policies and controls", "Pass an external certification audit"],
    ltMore: ["Certified by MQA Certification UK", "Renewed for a second consecutive year"],
  },
  {
    topic: "Commitment",
    diy: "Own the asset and every cost and risk of it",
    lt: "Shared or dedicated, from three years",
    diyMore: ["Capital spent up front, country by country", "Running costs and risk stay with you"],
    ltMore: ["Shared: several operators in one compound, lower costs, shorter timelines", "Dedicated: a whole teleport for one operator", "Minimum commitment of three years"],
  },
  { topic: "Time to first link", diy: "18–24 months", lt: "Weeks" },
];

// one quiet line icon per topic (Lucide), in the text colour, no background
const ICON: Record<string, LucideIcon> = {
  Land: MapPin,
  "Licences & zoning": FileCheck2,
  Power: Zap,
  Connectivity: Cable,
  "Security & operations": ShieldCheck,
  "Local presence": Users,
  "Antenna work": SatelliteDish,
  Certification: BadgeCheck,
  Commitment: CalendarRange,
  "Time to first link": Clock,
};
const TopicIcon = ({ topic }: { topic: string }) => {
  const Icon = ICON[topic];
  return <Icon size={18} strokeWidth={1.6} aria-hidden="true" className="shrink-0 text-heading opacity-55" />;
};

const X = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="mt-0.5 shrink-0 text-muted opacity-70"
  >
    <path
      d="M7 7l10 10M17 7L7 17"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);
const CHECK = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="mt-0.5 shrink-0 text-accent-ink"
  >
    <path
      d="M5 12.5l4.5 4.5L19 7.5"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const More = ({ items }: { items: string[] }) => (
  <ul className="mt-3 space-y-1.5 text-[13px] leading-snug">
    {items.map((t) => (
      <li key={t} className="flex gap-2">
        <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
        {t}
      </li>
    ))}
  </ul>
);

export default function Challenge() {
  // rows that are open; "Show all details" opens every row
  const [open, setOpen] = useState<Set<string>>(new Set());
  const expandable = ROWS.filter((r) => r.diyMore || r.ltMore);
  const allOpen = open.size === expandable.length;
  const toggle = (t: string) =>
    setOpen((o) => {
      const n = new Set(o);
      if (n.has(t)) n.delete(t);
      else n.add(t);
      return n;
    });
  // the signal crosses, then the comparison is scanned row by row
  const ref = useInView<HTMLElement>(
    (el) => {
      const tl = timeline();
      signal(tl, el, 0);
      fade(tl, q(el, '[data-anim="fade"]'), 250);
      scan(tl, q(el, '[data-anim="scan"]'), 700, 110);
      return () => tl.revert();
    },
  );

  return (
    <section ref={ref} className="tone-orange relative sec" data-bg-from="ink">
      <Signal />
      <div className="container-x">
        <div className="max-w-2xl">
          <p data-anim="fade" className="eyebrow">
            The challenge
          </p>
          <h2 data-anim="fade" className="h-section mt-4">
            Building a ground station takes years. Ours are ready now.
          </h2>
          <p data-anim="fade" className="lead mt-5">
            Every new country is a legal, technical and political project before
            the first link. We have already done that work, site by site.
          </p>
        </div>

        <div data-anim="fade" className="mt-14 flex items-center justify-between gap-4">
          <p className="text-sm text-muted">Open a row to see what it involves.</p>
          <button
            type="button"
            onClick={() => setOpen(allOpen ? new Set() : new Set(expandable.map((r) => r.topic)))}
            className="link shrink-0 text-sm"
          >
            {allOpen ? "Hide details" : "Show all details"}
          </button>
        </div>

        <div data-anim="fade" className="card mt-4 overflow-hidden">
          {/* header */}
          <div
            data-anim="scan"
            className="grid grid-cols-[1fr] border-b border-line md:grid-cols-[0.8fr_1fr_1fr]"
          >
            <div className="hidden px-6 py-4 md:block" />
            <div className="hidden px-6 py-4 text-sm font-semibold text-muted md:block">
              Building your own gateway
            </div>
            <div className="relative bg-[color-mix(in_srgb,var(--tone,var(--accent))_16%,transparent)] px-6 py-4 text-sm font-semibold text-heading md:border-l md:border-[color-mix(in_srgb,var(--tone,var(--accent))_35%,transparent)]">
              <span className="absolute inset-x-0 top-0 h-0.5 bg-[var(--tone,var(--accent))]" />
              With LiveTelco
            </div>
          </div>
          {ROWS.map((r, i) => {
            const canOpen = !!(r.diyMore || r.ltMore);
            const isOpen = open.has(r.topic);
            const last = i === ROWS.length - 1;
            return (
              <div
                key={r.topic}
                data-anim="scan"
                className={`grid transition-colors duration-200 md:grid-cols-[0.8fr_1fr_1fr] ${canOpen ? "cursor-pointer hover:bg-soft/70" : ""} ${last ? "" : "border-b border-line"}`}
                onClick={canOpen ? () => toggle(r.topic) : undefined}
              >
                <div className="px-6 pt-4 md:py-3.5">
                  {canOpen ? (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggle(r.topic);
                      }}
                      className="flex w-full items-center gap-3 text-left font-semibold tracking-[-0.011em] text-heading"
                    >
                      <TopicIcon topic={r.topic} />
                      <span className="flex-1">{r.topic}</span>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                        className={`shrink-0 text-accent-ink transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                      >
                        <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  ) : (
                    <span className="flex items-center gap-3 font-semibold tracking-[-0.011em] text-heading">
                      <TopicIcon topic={r.topic} />
                      {r.topic}
                    </span>
                  )}
                </div>
                <div className="flex gap-2.5 px-6 py-2 text-sm text-muted md:py-3.5">
                  {X}
                  <div>
                    <span className="font-medium md:hidden">Own build: </span>
                    {r.diy}
                    {isOpen && r.diyMore && <More items={r.diyMore} />}
                  </div>
                </div>
                <div
                  className={`flex gap-2.5 bg-[color-mix(in_srgb,var(--tone,var(--accent))_16%,transparent)] px-6 pb-5 pt-2 text-sm md:border-l md:border-[color-mix(in_srgb,var(--tone,var(--accent))_35%,transparent)] md:py-3.5 ${last ? "font-semibold text-heading" : "text-ink"}`}
                >
                  {CHECK}
                  <div>
                    {r.lt}
                    {isOpen && r.ltMore && <More items={r.ltMore} />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
