import type { ReactNode } from "react";
import "./night.css";

/**
 * One stretch of sky behind Projects, Experience and Education, so the three read as one night with no seams:
 * a single gradient, a cloud bank at the top that the page sinks through out of the hero, and two layers of
 * stars (one still, one slowly twinkling).
 */
export default function NightBand({ children }: { children: ReactNode }) {
  return (
    <div className="nb">
      <div className="nb-clouds" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="nb-stars" aria-hidden="true" />
      <div className="nb-stars nb-twinkle" aria-hidden="true" />
      {children}
    </div>
  );
}
