import Image from "next/image";
import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { work, type Project } from "@/config/work";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback, SectionHeader } from "@/components/SectionHeader";
import "./work.css";

/**
 * Work: one row per project, alternating sides. A framed screenshot (or, for open-source work, a small
 * change summary) with the laptop's warm light behind it; the title, what it does, its numbers, details,
 * stack and links beside it. Rows fade up as they scroll in.
 */

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

function Visual({ p }: { p: Project }) {
  const v = p.visual;
  if (v.type === "shot") {
    return (
      <div className="wk-window">
        <div className="wk-chrome" aria-hidden="true">
          <span className="wk-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="wk-url">{v.url}</span>
        </div>
        <Image src={v.src} width={v.width} height={v.height} alt={v.alt} sizes="(min-width: 1000px) 56vw, 92vw" />
      </div>
    );
  }
  return (
    <div className="wk-window wk-diff">
      <div className="wk-chrome">
        <span className="wk-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="wk-url">
          {v.repo} <b>{v.ref}</b>
        </span>
      </div>
      <ul className="wk-lines" aria-label={`What ${v.ref} changes`}>
        {v.lines.map((l, i) => (
          <li key={i} data-sign={l.sign}>
            <span aria-hidden="true">{l.sign}</span>
            {l.text}
          </li>
        ))}
      </ul>
      {v.note ? <div className="wk-diff-foot">{v.note}</div> : null}
    </div>
  );
}

export default function Work() {
  const total = String(work.projects.length).padStart(2, "0");

  return (
    <section id="work" className="sx wk" aria-labelledby="wk-heading">
      <RevealFallback />
      <div className="sx-stars" aria-hidden="true" />
      <RevealScope className="sx-inner">
        <SectionHeader id="wk-heading" eyebrow={work.eyebrow} heading={work.heading} intro={work.intro} />

        <ol className="wk-list">
          {work.projects.map((p, i) => (
            <li key={p.id} id={`work-${p.id}`} className="wk-row" data-flip={i % 2 === 1 ? "true" : undefined}>
              <div className="wk-meta" data-reveal style={d(0)}>
                <span className="wk-index">
                  {String(i + 1).padStart(2, "0")} <span>/ {total}</span>
                </span>
                <span className="wk-kind">{p.kind}</span>
              </div>

              <div className="wk-visual" data-reveal style={d(0.1)}>
                <Visual p={p} />
              </div>

              <div className="wk-body">
                <h3 className="wk-title" data-reveal style={d(0.12)}>
                  {p.title}
                </h3>
                <p className="wk-summary" data-reveal style={d(0.18)}>
                  {p.summary}
                </p>

                {p.metrics.length ? (
                  <dl className="wk-metrics" data-reveal style={d(0.24)}>
                    {p.metrics.map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd>{m.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}

                <ul className="sx-dashes wk-points" data-reveal style={d(0.3)}>
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>

                <p className="sx-tags" data-reveal style={d(0.34)}>
                  <span className="sr-only">Built with: </span>
                  {p.stack.map((s, k) => (
                    <span key={s}>
                      {s}
                      {k < p.stack.length - 1 ? <span className="sr-only">, </span> : null}
                    </span>
                  ))}
                </p>

                <div className="wk-links" data-reveal style={d(0.4)}>
                  {p.links.map((l, k) => (
                    <a
                      key={l.href}
                      href={l.href}
                      className={k === 0 ? "wk-cta" : "wk-link"}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {l.label}
                      {k === 0 ? <ArrowUpRight aria-hidden strokeWidth={1.8} /> : <ArrowRight aria-hidden strokeWidth={1.8} />}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </RevealScope>
    </section>
  );
}
