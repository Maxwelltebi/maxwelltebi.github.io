import type { CSSProperties } from "react";
import { experience } from "@/config/experience";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback, SectionHeader } from "@/components/SectionHeader";
import "./experience.css";

/**
 * Experience: a short timeline. The internship, with its headline result drawn as a before → after bar that
 * fills when it scrolls in, then the degree, with honors, leadership and coursework.
 */

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function Experience() {
  const { job, school } = experience;
  const meterStyle = {
    "--from": `${job.meter.from}%`,
    "--to": `${job.meter.to}%`,
  } as CSSProperties;

  return (
    <section id="experience" className="sx xp" aria-labelledby="xp-heading">
      <RevealFallback />
      <div className="sx-stars xp-stars" aria-hidden="true" />
      <RevealScope className="sx-inner">
        <SectionHeader id="xp-heading" eyebrow={experience.eyebrow} heading={experience.heading} intro={experience.intro} />

        <div className="xp-list">
          {/* ---------- the internship ---------- */}
          <article className="xp-entry" aria-labelledby="xp-job">
            <div className="xp-when" data-reveal style={d(0)}>
              <span className="xp-kind">Internship</span>
              <span className="xp-date">{job.when}</span>
              <span className="xp-where">{job.where}</span>
            </div>

            <div className="xp-main">
              <span className="xp-node" aria-hidden="true" />
              <p className="xp-role" data-reveal style={d(0.06)}>
                {job.role}
              </p>
              <h3 id="xp-job" className="xp-org" data-reveal style={d(0.1)}>
                {job.company}
              </h3>
              <p className="xp-lede" data-reveal style={d(0.16)}>
                {job.lede}
              </p>

              <figure className="xp-meter" data-reveal style={{ ...d(0.22), ...meterStyle }}>
                <figcaption className="xp-meter-head">
                  <span>{job.meter.label}</span>
                  <span className="xp-meter-nums">
                    <span className="xp-before">{job.meter.from}%</span>
                    <span aria-hidden="true">→</span>
                    <span className="xp-after">{job.meter.to}%</span>
                  </span>
                </figcaption>
                <div
                  className="xp-track"
                  role="img"
                  aria-label={`${job.meter.label} rose from ${job.meter.from}% to ${job.meter.to}%`}
                >
                  <span className="xp-fill" />
                  <span className="xp-mark" />
                </div>
                <p className="xp-meter-note">{job.meter.note}</p>
              </figure>

              <dl className="xp-metrics" data-reveal style={d(0.3)}>
                {job.metrics.map((m) => (
                  <div key={m.value}>
                    <dt>{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
              </dl>

              <ul className="sx-dashes xp-points" data-reveal style={d(0.36)}>
                {job.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <ul className="sx-tags" data-reveal style={d(0.4)} aria-label="Tools">
                {job.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </article>

          {/* ---------- the degree ---------- */}
          <article className="xp-entry" aria-labelledby="xp-school">
            <div className="xp-when" data-reveal style={d(0)}>
              <span className="xp-kind">Education</span>
              <span className="xp-date">{school.when}</span>
              <span className="xp-where">{school.where}</span>
            </div>

            <div className="xp-main">
              <span className="xp-node" aria-hidden="true" />
              <p className="xp-role" data-reveal style={d(0.06)}>
                {school.degree}
              </p>
              <div className="xp-school-row" data-reveal style={d(0.1)}>
                <h3 id="xp-school" className="xp-org">
                  {school.name}
                </h3>
                <p className="xp-gpa">
                  <span className="xp-gpa-num">{school.gpa}</span>
                  <span className="xp-gpa-label">
                    GPA
                    <br />
                    out of 4.0
                  </span>
                </p>
              </div>

              <h4 className="xp-sub" data-reveal style={d(0.16)}>
                Honors
              </h4>
              <ul className="xp-honors">
                {school.honors.map((h, i) => (
                  <li key={h.title} data-reveal style={d(0.2 + i * 0.07)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.5l2.4 6.6 7 .3-5.5 4.3 1.9 6.8L12 16.6l-5.8 3.9 1.9-6.8L2.6 9.4l7-.3z" />
                    </svg>
                    <span className="xp-honor-title">{h.title}</span>
                    <span className="xp-honor-detail">{h.detail}</span>
                  </li>
                ))}
              </ul>

              <div className="xp-two" data-reveal style={d(0.36)}>
                <div>
                  <h4 className="xp-sub">Leadership</h4>
                  <p className="xp-lead">
                    <strong>{school.leadership.title}</strong>
                    <span>{school.leadership.detail}</span>
                  </p>
                </div>
                <div>
                  <h4 className="xp-sub">Coursework</h4>
                  <ul className="sx-tags xp-course">
                    {school.coursework.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </article>
        </div>
      </RevealScope>
    </section>
  );
}
