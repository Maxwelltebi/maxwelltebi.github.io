import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { research } from "@/config/research";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback, SectionHeader } from "@/components/SectionHeader";
import FlaggedFigure from "./FlaggedFigure";
import "./research.css";

/**
 * Research: the AI-text detector. The study on the left, its key result as a figure on the right
 * (the dots), then the numbers and how the method works.
 */

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function Research() {
  const r = research;
  return (
    <section id="research" className="sx rs" aria-labelledby="rs-heading">
      <RevealFallback />
      <div className="sx-stars rs-stars" aria-hidden="true" />
      <RevealScope className="sx-inner">
        <SectionHeader id="rs-heading" eyebrow={r.eyebrow} heading={r.heading} intro={r.intro} />

        <article className="rs-study" aria-labelledby="rs-title">
          <div className="rs-text">
            <p className="rs-meta" data-reveal style={d(0)}>
              <span className="rs-program">{r.program}</span>
              <span>{r.when}</span>
              <span>{r.mode}</span>
            </p>

            <p className="rs-status" data-reveal style={d(0.06)}>
              {r.paper ? (
                <a href={r.paper.href} target="_blank" rel="noopener noreferrer">
                  {r.paper.label}
                  <ArrowUpRight aria-hidden="true" size={15} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <>
                  <span className="rs-pulse" aria-hidden="true" />
                  {r.status}
                </>
              )}
            </p>

            <h3 id="rs-title" className="rs-title" data-reveal style={d(0.1)}>
              {r.title}
            </h3>
            <p className="rs-role" data-reveal style={d(0.14)}>
              {r.role}
            </p>
            <p className="rs-lede" data-reveal style={d(0.18)}>
              {r.lede}
            </p>

            <div className="rs-mentors" data-reveal style={d(0.24)}>
              <h4>Mentors</h4>
              <ul>
                {r.mentors.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rs-visual" data-reveal style={d(0.12)}>
            <FlaggedFigure />
          </div>
        </article>

        <dl className="rs-metrics">
          {r.metrics.map((m, i) => (
            <div key={m.label} data-reveal style={d(0.05 + i * 0.07)}>
              <dt>{m.label}</dt>
              <dd>
                {"from" in m && m.from ? (
                  <>
                    <span className="rs-from">{m.from}</span>
                    <span className="rs-arrow" aria-label="to">
                      →
                    </span>
                  </>
                ) : null}
                {m.value}
              </dd>
            </div>
          ))}
        </dl>

        <ol className="rs-method" aria-label="How it works">
          {r.method.map((s, i) => (
            <li key={s.title} data-reveal style={d(0.05 + i * 0.09)}>
              <span className="rs-step" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h4>{s.title}</h4>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </RevealScope>
    </section>
  );
}
