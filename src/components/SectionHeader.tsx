import type { CSSProperties } from "react";
import "./section.css";

/** The header every section after the hero shares: a small label, a large italic heading, an intro beside it. */
export function SectionHeader({
  id,
  eyebrow,
  heading,
  intro,
}: {
  id: string;
  eyebrow: string;
  heading: string;
  intro: string;
}) {
  const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
  return (
    <header className="sx-head">
      <div>
        <p className="sx-eyebrow" data-reveal style={d(0)}>
          {eyebrow}
        </p>
        <h2 id={id} className="sx-heading" data-reveal style={d(0.08)}>
          {heading}
        </h2>
      </div>
      <p className="sx-intro" data-reveal style={d(0.18)}>
        {intro}
      </p>
    </header>
  );
}

/** Without JavaScript the reveal never runs, so everything shows. */
export function RevealFallback() {
  return (
    <noscript>
      <style>{`.sx [data-reveal]{opacity:1!important;transform:none!important}`}</style>
    </noscript>
  );
}
