import type { CSSProperties } from "react";
import { site } from "@/config/site";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback } from "@/components/SectionHeader";
import ContactActions from "./ContactActions";
import { GrainDissolve } from "@/components/ui/grain-dissolve";
import "./contact.css";

/**
 * Contact: the night's last scene. The invitation and the ways to reach me on the left; on the right the
 * portrait, printed in grains of dust (Grain Dissolve) floating free on the night, with no frame: they gather
 * on arrival, blow away from the pointer and drift back, and a click sends a shockwave through them.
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
          <div className="ct-float">
            {/* the grains get room past the portrait's edges, so blown dust drifts freely instead of being cut off */}
            <div className="ct-grain">
              {/* the face sits a little above the middle of the photo */}
              <GrainDissolve src={c.portrait} alt={c.portraitAlt} focus={[0.5, 0.42]} />
            </div>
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
