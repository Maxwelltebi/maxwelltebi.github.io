import type { CSSProperties } from "react";
import { experience } from "@/config/experience";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback, SectionHeader } from "@/components/SectionHeader";
import { PinCard } from "@/components/cards/PinCard";
import { SpaceDeco, type SpaceKind } from "@/components/cards/SpaceDeco";
import "./experience.css";

/**
 * Experience: one Monochrome card per role, side by side, their corner stars joined by the same marching
 * dashed line as the projects. Closed, a card says who, when and what; open, it shows the headline result
 * (as a meter where it is a percentage), the numbers, what I did and the stack. Each card carries a piece of
 * sky in its corner: a crescent moon, a constellation.
 */

const SKY: SpaceKind[] = ["moon", "constellation"];

export default function Experience() {
  return (
    <section id="experience" className="sx xp" aria-labelledby="xp-heading">
      <RevealFallback />
      <RevealScope className="sx-inner">
        <SectionHeader id="xp-heading" eyebrow={experience.eyebrow} heading={experience.heading} intro={experience.intro} />

        <div className="xp-grid">
          <svg className="xp-line" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 1 L100 1" />
          </svg>
          {experience.jobs.map((j, i) => (
            <PinCard
              key={j.id}
              reveal={0.1 + i * 0.12}
              deco={<SpaceDeco kind={SKY[i % SKY.length]} uid={`sky-${j.id}`} />}
              number={`${j.when} · ${j.where}`}
              title={j.org}
              headline={j.headline}
              desc={
                <>
                  <p className="xp-role">{j.role}</p>
                  <p>{j.lede}</p>
                </>
              }
            >
              <p className="pc-label">{j.meter.label}</p>
              <p className="xp-meter-nums">
                <span className="xp-from">{j.meter.from}</span> → <span className="xp-to">{j.meter.to}</span>
              </p>
              {j.meter.bar ? (
                <div
                  className="xp-bar"
                  role="img"
                  aria-label={`${j.meter.label}: from ${j.meter.from} to ${j.meter.to}`}
                  style={{ "--from": `${j.meter.bar.from}%`, "--to": `${j.meter.bar.to}%` } as CSSProperties}
                >
                  <i className="xp-bar-was" />
                  <i className="xp-bar-fill" />
                  <i className="xp-bar-head" />
                </div>
              ) : null}
              {j.meter.note ? <p className="xp-note">{j.meter.note}</p> : null}

              <dl className="pc-metrics">
                {j.metrics.map((m) => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
              </dl>
              <ul className="sx-dashes">
                {j.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <p className="sx-tags">
                {j.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </p>
            </PinCard>
          ))}
        </div>
      </RevealScope>
    </section>
  );
}
