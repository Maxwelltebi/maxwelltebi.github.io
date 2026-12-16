"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { Plus } from "lucide-react";
import "./star-card.css";

/**
 * The card every section after the hero is built from: a dark glass frame pinned to the sky by a small
 * glowing star, with a tinted panel inside. The header is one button; it opens the panel to show `children`.
 *
 * Pass `open` and `onToggle` to control it (Projects keeps one card open at a time); leave them out and the
 * card keeps its own state. Closed content is `inert`, so its links are skipped by Tab and screen readers.
 */

export type StarTheme = "amber" | "moon" | "nebula";

export function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2C12.6 8.2 15.8 11.4 22 12C15.8 12.6 12.6 15.8 12 22C11.4 15.8 8.2 12.6 2 12C8.2 11.4 11.4 8.2 12 2Z"
      />
    </svg>
  );
}

export function StarCard({
  theme,
  header,
  children,
  open: openProp,
  onToggle,
  className,
  style,
  headingLevel = 3,
  reveal,
}: {
  theme: StarTheme;
  /** What the closed card shows, inside the button. Phrasing content only (spans), no blocks or links. */
  header: ReactNode;
  children: ReactNode;
  open?: boolean;
  onToggle?: () => void;
  className?: string;
  style?: CSSProperties;
  headingLevel?: 2 | 3;
  /** Delay (s) for the section's scroll reveal; omit for no reveal. */
  reveal?: number;
}) {
  const [own, setOwn] = useState(false);
  const open = openProp ?? own;
  const toggle = onToggle ?? (() => setOwn((o) => !o));
  const panelId = useId();
  const H = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className={`sc${className ? ` ${className}` : ""}`} data-theme={theme} data-open={open ? "true" : undefined} style={style}>
      {/* the scroll reveal moves this wrapper, so it never fights the frame's own hover lift */}
      <div
        className="sc-reveal"
        data-reveal={reveal === undefined ? undefined : ""}
        style={reveal === undefined ? undefined : ({ "--d": `${reveal}s` } as CSSProperties)}
      >
        <div className="sc-frame">
          <span className="sc-star" aria-hidden="true">
            <StarIcon />
          </span>
          <div className="sc-panel">
            <H className="sc-h">
              <button type="button" className="sc-toggle" aria-expanded={open} aria-controls={panelId} onClick={toggle}>
                <span className="sc-head">{header}</span>
                <span className="sc-plus" aria-hidden="true">
                  <Plus strokeWidth={2} />
                </span>
              </button>
            </H>
            <div id={panelId} className="sc-more" inert={!open}>
              <div className="sc-more-in">
                <div className="sc-body">{children}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
