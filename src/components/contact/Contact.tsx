import type { CSSProperties } from "react";
import { site } from "@/config/site";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback } from "@/components/SectionHeader";
import ContactActions from "./ContactActions";
import "./contact.css";

/**
 * Contact: the night's last scene. The invitation and the ways to reach me on the left; on the right the
 * portrait in an arched window, lit from one side by the same warm light as the hero's laptop.
 */

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function Contact() {
  const c = site.contact;
  return (
    <section id="contact" className="sx ct" aria-labelledby="ct-heading">
      <RevealFallback />
      <div className="sx-stars" aria-hidden="true" />
      <div className="ct-horizon" aria-hidden="true" />
      <RevealScope className="sx-inner ct-grid">
        <div className="ct-text">
          <p className="sx-eyebrow" data-reveal style={d(0)}>
            {c.eyebrow}
          </p>
          <h2 id="ct-heading" className="ct-heading" data-reveal style={d(0.08)}>
            {c.heading.map((line, i) => (
              <span key={line} className={i === c.heading.length - 1 ? "ct-lit" : undefined}>
                {line}
              </span>
            ))}
          </h2>

          <p className="ct-status" data-reveal style={d(0.16)}>
            <span className="ct-dot" aria-hidden="true" />
            {site.hero.availability}
          </p>
          <p className="ct-body" data-reveal style={d(0.2)}>
            {c.body}
          </p>

          <div className="ct-actions" data-reveal style={d(0.28)}>
            <ContactActions />
          </div>
        </div>

        <figure className="ct-portrait" data-reveal style={d(0.14)}>
          <div className="ct-arch">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
            <img src={c.portrait} alt={c.portraitAlt} width={960} height={1280} loading="lazy" decoding="async" />
            <span className="ct-rim" aria-hidden="true" />
          </div>
          <figcaption className="ct-caption">
            <span>{site.name}</span>
            <span>{site.location}</span>
          </figcaption>
        </figure>
      </RevealScope>
    </section>
  );
}
