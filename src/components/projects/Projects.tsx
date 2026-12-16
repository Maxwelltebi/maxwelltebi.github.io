"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";
import { work, type Project } from "@/config/work";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback, SectionHeader } from "@/components/SectionHeader";
import { StarCard, type StarTheme } from "@/components/cards/StarCard";
import "./projects.css";

/**
 * Projects: one star card per project, pinned to the sky at a slight tilt and joined by a dashed
 * constellation line that runs star to star and ends at GitHub. One card is open at a time: it straightens,
 * widens around its own star and unfolds the screenshot, numbers, details and links. Escape closes it.
 *
 * The line is drawn from the stars' measured positions, so it follows the cards as they tilt, open and
 * reveal. Below 900px the cards stack in a column and the line is hidden.
 */

const THEMES: StarTheme[] = ["amber", "moon", "nebula"];

/** Where each card is pinned on the desktop board: left edge in % of the board, top in px, tilt in degrees. */
const PINS = [
  { x: 10, y: 0, r: 6 },
  { x: 59, y: 160, r: -6 },
  { x: 19, y: 470, r: 5 },
];
/** More than three projects repeat the pattern lower down. */
const ROW = 620;
/** A closed card is about this tall; the board leaves room below the last one for the line's end. */
const CARD_H = 290;

function pin(i: number) {
  const p = PINS[i % PINS.length];
  return { ...p, y: p.y + Math.floor(i / PINS.length) * ROW };
}

/** Smooth S-curves through the stars, leaving and arriving level. */
function constellation(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dir = b.x >= a.x ? 1 : -1;
    const k = Math.max(90, Math.abs(b.x - a.x) * 0.55);
    d += ` C${(a.x + dir * k).toFixed(1)} ${a.y.toFixed(1)}, ${(b.x - dir * k).toFixed(1)} ${b.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }
  return d;
}

function Visual({ p }: { p: Project }) {
  const v = p.visual;
  if (v.type === "shot") {
    return (
      <div className="pj-shot">
        <Image src={v.src} width={v.width} height={v.height} alt={v.alt} sizes="440px" />
      </div>
    );
  }
  return (
    <div className="pj-diff">
      <p className="pj-diff-head">
        {v.repo} <b>{v.ref}</b>
      </p>
      <ul aria-label={`What ${v.ref} changes`}>
        {v.lines.map((l, i) => (
          <li key={i} data-sign={l.sign}>
            <span aria-hidden="true">{l.sign}</span>
            {l.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Projects() {
  const projects = work.projects;
  const [open, setOpen] = useState<number | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState({ w: 0, h: 0, d: "", board: 0 });

  const last = pin(projects.length - 1);
  const endTop = last.y + CARD_H + 40;
  const baseH = endTop + 60;

  // measure the stars (and the open card's bottom, so the board grows to hold it)
  const measure = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const b = board.getBoundingClientRect();
    const pts = Array.from(board.querySelectorAll<HTMLElement>(".sc-star svg, .pj-end-star")).map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top };
    });
    const openEl = board.querySelector<HTMLElement>(".pj-card[data-open]");
    const need = openEl ? openEl.getBoundingClientRect().bottom - b.top + 48 : 0;
    const boardH = Math.max(baseH, Math.ceil(need));
    setGeo((g) => {
      const d = constellation(pts);
      return g.d === d && g.w === b.width && g.h === b.height && g.board === boardH ? g : { w: b.width, h: b.height, d, board: boardH };
    });
  }, [baseH]);

  // follow the cards while they move: on resize, and frame by frame for a moment after each open or close
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const ro = new ResizeObserver(measure);
    ro.observe(board);
    let raf = 0;
    const until = performance.now() + 900;
    const loop = () => {
      measure();
      if (performance.now() < until) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [open, measure]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const total = String(projects.length).padStart(2, "0");

  return (
    <section id="work" className="sx pj" aria-labelledby="pj-heading">
      <RevealFallback />
      <RevealScope className="sx-inner">
        <SectionHeader id="pj-heading" eyebrow={work.eyebrow} heading={work.heading} intro={work.intro} />

        <div
          ref={boardRef}
          className="pj-board"
          style={{ "--h": `${geo.board || baseH}px` } as CSSProperties}
          onTransitionEnd={measure}
        >
          {geo.w > 0 ? (
            <svg className="pj-path" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true">
              <path d={geo.d} />
            </svg>
          ) : null}

          {projects.map((p, i) => {
            const at = pin(i);
            return (
              <StarCard
                key={p.id}
                theme={THEMES[i % THEMES.length]}
                className="pj-card"
                style={{ "--x": `${at.x}%`, "--y": `${at.y}px`, "--r": `${at.r}deg`, zIndex: open === i ? 5 : 3 - (i % 3) } as CSSProperties}
                open={open === i}
                onToggle={() => setOpen(open === i ? null : i)}
                reveal={0.1 + i * 0.12}
                header={
                  <>
                    <span className="sc-num">
                      {String(i + 1).padStart(2, "0")}
                      <span className="sr-only"> of {total}</span>
                    </span>
                    <span className="sc-title">{p.title}</span>
                    <span className="sc-sub">{p.kind}</span>
                  </>
                }
              >
                <Visual p={p} />
                <p className="sc-text">{p.summary}</p>
                {p.metrics.length ? (
                  <dl className="sc-metrics">
                    {p.metrics.map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd>{m.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                <ul className="sx-dashes">
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <p className="sx-tags">
                  <span className="sr-only">Built with: </span>
                  {p.stack.map((s, k) => (
                    <span key={s}>
                      {s}
                      {k < p.stack.length - 1 ? <span className="sr-only">, </span> : null}
                    </span>
                  ))}
                </p>
                <div className="sc-links">
                  {p.links.map((l, k) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label}
                      {k === 0 ? <ArrowUpRight aria-hidden strokeWidth={1.8} /> : <ArrowRight aria-hidden strokeWidth={1.8} />}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ))}
                </div>
              </StarCard>
            );
          })}

          <p className="pj-end" style={{ "--y": `${endTop}px` } as CSSProperties} data-reveal="">
            <span className="pj-end-star" aria-hidden="true" />
            <a href={site.github} target="_blank" rel="noopener noreferrer">
              More on GitHub <ArrowRight aria-hidden strokeWidth={1.8} />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </RevealScope>
    </section>
  );
}
