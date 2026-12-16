"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { Plus } from "lucide-react";
import "./pin-card.css";

/**
 * The card every section after the hero is built from: the pinned "how it works" card, in its dark-mode
 * colours. A neutral frame, a pushpin in the card's colour, a tinted panel with a handwritten number,
 * a title and a line of description. The header is one button; it opens the panel to show `children`.
 *
 * Pass `open` and `onToggle` to control it (Projects keeps one card open at a time); leave them out and the
 * card keeps its own state. Closed content is `inert`, so its links are skipped by Tab and screen readers.
 */

export type CardTheme = "orange" | "blue" | "purple";

export function Pin({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M16 3a1 1 0 0 1 .117 1.993l-.117 .007v4.764l1.894 3.789a1 1 0 0 1 .1 .331l.006 .116v2a1 1 0 0 1 -.883 .993l-.117 .007h-4v4a1 1 0 0 1 -1.993 .117l-.007 -.117v-4h-4a1 1 0 0 1 -.993 -.883l-.007 -.117v-2a1 1 0 0 1 .06 -.34l.046 -.107l1.894 -3.791v-4.762a1 1 0 0 1 -.117 -1.993l.117 -.007h8z" />
    </svg>
  );
}

export function PinCard({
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
  theme: CardTheme;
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
    <article className={`pc${className ? ` ${className}` : ""}`} data-theme={theme} data-open={open ? "true" : undefined} style={style}>
      {/* the scroll reveal moves this wrapper, so it never fights the card's own hover */}
      <div
        className="pc-reveal"
        data-reveal={reveal === undefined ? undefined : ""}
        style={reveal === undefined ? undefined : ({ "--d": `${reveal}s` } as CSSProperties)}
      >
        <div className="pc-frame">
          <Pin className="pc-pin" />
          <div className="pc-panel">
            <H className="pc-h">
              <button type="button" className="pc-toggle" aria-expanded={open} aria-controls={panelId} onClick={toggle}>
                <span className="pc-head">{header}</span>
                <span className="pc-plus" aria-hidden="true">
                  <Plus strokeWidth={2} />
                </span>
              </button>
            </H>
            <div id={panelId} className="pc-more" inert={!open}>
              <div className="pc-more-in">
                <div className="pc-body">{children}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
