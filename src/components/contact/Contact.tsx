import type { CSSProperties } from "react";
import { site } from "@/config/site";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback } from "@/components/SectionHeader";
import ContactActions from "./ContactActions";
import { GrainDissolve } from "@/components/ui/grain-dissolve";
import CloudFloor from "@/components/night/CloudFloor";
import "./contact.css";

/**
 * Contact: the night's last scene, on the same cloud sea as the rest of the page. The portrait, printed in
 * grains of dust (Grain Dissolve), fills the whole section behind everything; the invitation and the ways to reach me sit centred on top of it, over a soft
 * veil that keeps them readable. The grains gather on arrival, blow away from the pointer and drift back,
 * and a click sends a shockwave through them.
 */

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function Contact() {
  const c = site.contact;
  return (
    <section id="contact" className="sx ct" aria-labelledby="ct-heading">
      <RevealFallback />
      <div className="sx-stars" aria-hidden="true" />
      <div className="ct-horizon" aria-hidden="true" />
      <CloudFloor />
      {/* the face sits a little above the middle of the photo; it stays centred behind the words */}
      <div className="ct-portrait">
        <GrainDissolve src={c.portrait} alt={c.portraitAlt} focus={[0.5, 0.42]} />
      </div>
      <div className="ct-veil" aria-hidden="true" />
      <RevealScope className="sx-inner ct-center">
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
          {site.hero.availability}
        </p>
        <p className="ct-body" data-reveal style={d(0.2)}>
          {c.body}
        </p>

        <div className="ct-actions" data-reveal style={d(0.28)}>
          <ContactActions />
        </div>
      </RevealScope>
    </section>
  );
}
