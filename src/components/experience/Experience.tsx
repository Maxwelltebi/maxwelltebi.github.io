import type { CSSProperties } from "react";
import { experience } from "@/config/experience";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback, SectionHeader } from "@/components/SectionHeader";
import { PinCard, type CardTheme } from "@/components/cards/PinCard";
import "./experience.css";

/**
 * Experience: one pinned card per role, side by side, their pins joined by the same marching dashed line as
 * the projects. Closed, a card says who, when and what; open, it shows the headline result (as a meter where
 * it is a percentage), the numbers, what I did and the stack.
 */

const THEMES: CardTheme[] = ["orange", "blue", "purple"];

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
              theme={THEMES[i % THEMES.length]}
              reveal={0.1 + i * 0.12}
              header={
                <>
                  <span className="pc-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pc-title">{j.org}</span>
                  <span className="pc-desc">
                    {j.role} · {j.when} · {j.where}
                  </span>
                  <span className="pc-desc">{j.lede}</span>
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
