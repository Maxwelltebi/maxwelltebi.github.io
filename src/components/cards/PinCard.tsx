"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import "./pin-card.css";

/**
 * The card every section after the hero is built from: the "Monochrome" card. A black rounded frame around
 * a grey gradient, nested translucent circles in the top-right corner with a star pinned in the smallest
 * one, a number, a bold title, a description, and "View more" in the bottom-right corner.
 *
 * "View more" is the one button: it opens the card to show `children` (and reads "View less" once open).
 * A closed card opens from a click anywhere on it. Pass `open` and `onToggle` to control it (Projects keeps
 * one card open at a time); leave them out and the card keeps its own state. Closed content is `inert`.
 */

export function StarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2C12.6 8.2 15.8 11.4 22 12C15.8 12.6 12.6 15.8 12 22C11.4 15.8 8.2 12.6 2 12C8.2 11.4 11.4 8.2 12 2Z"
      />
    </svg>
  );
}

export function PinCard({
  number,
  title,
  desc,
  headline,
  children,
  open: openProp,
  onToggle,
  className,
  style,
  headingLevel = 3,
  reveal,
  deco,
}: {
  /** A short label above the title: "01", "4.0 GPA". */
  number: ReactNode;
  title: string;
  /** The lines under the title. Phrasing content or paragraphs. */
  desc: ReactNode;
  /** The one number a closed card leads with, so it reads at a glance without opening. */
  headline?: { value: string; label: string };
  children: ReactNode;
  open?: boolean;
  onToggle?: () => void;
  className?: string;
  style?: CSSProperties;
  headingLevel?: 2 | 3;
  /** Delay (s) for the section's scroll reveal; omit for no reveal. */
  reveal?: number;
  /** Decorative art for the bottom-left corner, behind the words (Projects puts a planet, galaxy or comet there). */
  deco?: ReactNode;
}) {
  const [own, setOwn] = useState(false);
  const open = openProp ?? own;
  const toggle = onToggle ?? (() => setOwn((o) => !o));
  const panelId = useId();
  const H = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className={`pc${className ? ` ${className}` : ""}`} data-open={open ? "true" : undefined} style={style}>
      {/* the scroll reveal moves this wrapper, so it never fights the card's own hover */}
      <div
        className="pc-reveal"
        data-reveal={reveal === undefined ? undefined : ""}
        style={reveal === undefined ? undefined : ({ "--d": `${reveal}s` } as CSSProperties)}
      >
        <div className="pc-frame">
          <div className="pc-panel">
            {deco ? (
              <div className="pc-deco" aria-hidden="true">
                {deco}
              </div>
            ) : null}
            <div className="pc-corner" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <span>
                <StarIcon />
              </span>
            </div>

            <div className="pc-content">
              <p className="pc-num">{number}</p>
              <H className="pc-title">{title}</H>
              <div className="pc-desc">{desc}</div>
              {headline ? (
                <p className="pc-headline">
                  <strong>{headline.value}</strong> <span>{headline.label}</span>
                </p>
              ) : null}
            </div>

            <div id={panelId} className="pc-more" inert={!open}>
              <div className="pc-more-in">
                <div className="pc-body">{children}</div>
              </div>
            </div>

            <div className="pc-foot">
              <button type="button" className="pc-view" aria-expanded={open} aria-controls={panelId} onClick={toggle}>
                <span className="pc-view-label">{open ? "View less" : "View more"}</span>
                <span className="sr-only"> about {title}</span>
                <ChevronDown aria-hidden strokeWidth={3} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
