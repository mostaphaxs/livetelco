"use client";

import LoopVideo from "./LoopVideo";
import Signal from "./Signal";
import { useInView } from "@/lib/motion";
import { useSpotlight } from "@/lib/spotlight";
import { fade, power, q, signal, timeline } from "@/lib/reveal";

// Each service is explained by a short looping clip in the film's line style
// (made with HyperFrames; sources in public/services_clips)
const SERVICES = [
  {
    title: "Security",
    body: "Premium with 24/7 guards, or Standard with automated access control, CCTV and NOC monitoring.",
    clip: "/media/services/security",
    label: "Animation: CCTV watches the fenced site, a vehicle is let in through access control, an intrusion on the fence raises a NOC alert and a guard is sent",
  },
  {
    title: "Technical services",
    body: "Our teams install and maintain antennas on request — trained by and acting under the guidance of each operator.",
    clip: "/media/services/technical",
    label: "Animation: an antenna is installed on its pad, a technician aligns it to a passing satellite, and a maintenance checklist is completed",
  },
  {
    title: "Site acquisition",
    body: "Need a new country? We find and acquire the land, then handle permits and greenfield construction.",
    clip: "/media/services/acquisition",
    label: "Animation: land is found on a map, the plot is surveyed, permits are approved and the teleport is built",
  },
  {
    title: "Connectivity",
    body: "100G+ fibre with redundancy across Tier 1 operators, and 500 kVA+ of power on a 99.5% SLA.",
    clip: "/media/services/connectivity",
    label: "Animation: grid power feeds the shelter, backup takes over when the grid drops, and traffic stays up on a second fibre route when one is cut",
  },
];

export default function Services() {
  const spot = useSpotlight<HTMLDivElement>();
  // the signal crosses, the colocation illustration switches on like a screen,
  // then the service cards appear with their clips
  const ref = useInView<HTMLElement>((el) => {
    const tl = timeline();
    signal(tl, el, 0);
    fade(tl, q(el, '[data-anim="fade"]'), 250);
    power(tl, q(el, '[data-anim="power"]'), 700);
    fade(tl, q(el, '[data-anim="card"]'), 950, 110);
    return () => tl.revert();
  });

  return (
    <section ref={ref} id="services" className="tone-pink relative sec">
      <Signal />
      <div className="container-x">
        <div className="grid items-end gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p data-anim="fade" className="eyebrow">
              Services
            </p>
            <h2 data-anim="fade" className="h-section mt-4">
              A facility provider, not an antenna operator.
            </h2>
          </div>
          <p data-anim="fade" className="lead max-w-md lg:justify-self-end">
            We provide everything around the antenna. You keep full control of
            your antennas and your network.
          </p>
        </div>

        {/* featured: colocation */}
        <article
          data-anim="fade"
          className="card mt-14 grid overflow-hidden lg:grid-cols-[1fr_1.15fr]"
        >
          <div className="p-8 sm:p-10">
            <h3 className="font-display text-2xl font-semibold tracking-[-0.015em]">
              Colocation
            </h3>
            <p className="mt-3 leading-relaxed text-muted">
              A fenced antenna area in a shared compound, or a whole teleport
              reserved for you. Power, fibre, shelters and people around your
              antennas.
            </p>
            <dl className="mt-8 grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-heading">Shared teleport</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted">
                  Several operators in one compound. Lower costs, shorter
                  timelines.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-heading">
                  Dedicated teleport
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted">
                  A complete site reserved for one operator, on a 3+ year
                  agreement.
                </dd>
              </div>
            </dl>
            <a href="#quote" className="link mt-8 inline-block text-sm">
              Ask for availability
            </a>
          </div>
          <div
            data-anim="power"
            className="tone-media relative aspect-video lg:aspect-auto lg:min-h-[260px]"
          >
            <LoopVideo
              src="/media/services/colocation.mp4"
              poster="/media/services/colocation.webp"
              label="Animation: a fenced compound is shared between three operators, then becomes a dedicated teleport for one"
              fit="contain"
            />
          </div>
        </article>

        <div ref={spot} className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <article
              key={s.title}
              data-anim="card"
              className="card card-hover spot group overflow-hidden"
            >
              <div className="tone-media relative aspect-[2/1] overflow-hidden border-b border-line">
                <LoopVideo src={`${s.clip}.mp4`} poster={`${s.clip}.webp`} label={s.label} />
              </div>
              <div className="p-6 pt-5">
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {s.body}
                </p>
              </div>
            </article>
          ))}
        </div>
        <p data-anim="fade" className="mt-8 max-w-3xl text-sm leading-relaxed text-muted">
          <strong className="font-semibold text-heading">Who we serve:</strong> Mainly LEO constellations, and also GEO
          and MEO operators, broadcasters and any operator needing an in-country ground station.
        </p>
      </div>
    </section>
  );
}
