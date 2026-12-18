"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";
import { work, type Project } from "@/config/work";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback, SectionHeader } from "@/components/SectionHeader";
import { PinCard } from "@/components/cards/PinCard";
import { SpaceDeco, type SpaceKind } from "@/components/cards/SpaceDeco";
import "./projects.css";

/**
 * Projects: Monochrome cards laid out and linked as the "how it works" board: the same positions and ±8°
 * tilts, and the same marching dashed path behind them (from 768px up). One card is open at a time: it
 * straightens, widens about its centre and unfolds the screenshot, numbers, details and links. The board
 * grows to hold it. Escape closes it. Each card carries a small piece of sky in its corner: a planet, a
 * galaxy, a comet.
 */

const SKY: SpaceKind[] = ["planet", "galaxy", "comet"];

/** The board's card positions: top in px, and either `left` or `right` in % of the board; tilt in degrees. */
const POSITIONS: { top: number; left?: number; right?: number; rotate: number }[] = [
  { top: 0, left: 15, rotate: 8 },
  { top: 120, right: 15, rotate: -8 },
  { top: 450, left: 15, rotate: 8 },
  { top: 570, right: 10, rotate: -8 },
  { top: 850, left: 15, rotate: 8 },
];

/** The board's height for 1, 2, 3, 4 and 5+ cards. */
function boardHeight(n: number) {
  return n === 1 ? 400 : n === 2 ? 450 : n === 3 ? 800 : n === 4 ? 900 : 1130;
}

/** The dashed path, in a 1000-wide box as tall as the board: card 1 → 2 → 3 → 4 → 5. */
function pathFor(n: number) {
  const segs = [
    "M 290 150 C 500 150, 550 270, 710 270", // 1 -> 2
    " C 850 270, 500 350, 290 450", // 2 -> 3
    " C 290 600, 550 720, 750 720", // 3 -> 4
    " C 950 720, 500 800, 290 850", // 4 -> 5
  ];
  return segs.slice(0, Math.max(0, Math.min(n, 5) - 1)).join("");
}

const CARD_W = 280;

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
  const base = boardHeight(projects.length);
  const [height, setHeight] = useState(base);

  // the board grows to hold an open card, following it as it unfolds
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    let raf = 0;
    const until = performance.now() + 800;
    const fit = () => {
      const card = board.querySelector<HTMLElement>(".pj-card[data-open]");
      const need = card ? card.offsetTop + card.offsetHeight + 48 : 0;
      setHeight(Math.max(base, need));
      if (performance.now() < until) raf = requestAnimationFrame(fit);
    };
    raf = requestAnimationFrame(fit);
    return () => cancelAnimationFrame(raf);
  }, [open, base]);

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

        <div ref={boardRef} className="pj-board" style={{ "--board-h": `${height}px` } as CSSProperties}>
          {projects.length > 1 ? (
            <svg className="pj-path" viewBox={`0 0 1000 ${base}`} preserveAspectRatio="none" style={{ height: base }} aria-hidden="true">
              <path d={pathFor(projects.length)} />
            </svg>
          ) : null}

          {projects.map((p, i) => {
            const pos = POSITIONS[i % POSITIONS.length];
            const left = pos.left !== undefined ? `${pos.left}%` : `calc(${100 - (pos.right ?? 0)}% - ${CARD_W}px)`;
            return (
              <PinCard
                key={p.id}
                className="pj-card"
                style={
                  {
                    "--left": left,
                    "--top": `${pos.top}px`,
                    "--rotate": `${pos.rotate}deg`,
                    zIndex: open === i ? 20 : 10,
                  } as CSSProperties
                }
                open={open === i}
                onToggle={() => setOpen(open === i ? null : i)}
                reveal={0.1 + i * 0.12}
                deco={<SpaceDeco kind={SKY[i % SKY.length]} uid={`sky-${p.id}`} />}
                number={
                  <>
                    {String(i + 1).padStart(2, "0")} / {total}
                  </>
                }
                title={p.title}
                desc={<p>{p.kind}</p>}
                headline={p.headline ?? p.metrics[0]}
              >
                <Visual p={p} />
                <p className="pc-text">{p.summary}</p>
                {p.metrics.length ? (
                  <dl className="pc-metrics">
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
                <div className="pc-links">
                  {p.links.map((l, k) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label}
                      {k === 0 ? <ArrowUpRight aria-hidden strokeWidth={1.8} /> : <ArrowRight aria-hidden strokeWidth={1.8} />}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ))}
                </div>
              </PinCard>
            );
          })}
        </div>

        <p className="pj-more" data-reveal="">
          <a href={site.github} target="_blank" rel="noopener noreferrer">
            More on GitHub <ArrowRight aria-hidden strokeWidth={1.8} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </RevealScope>
    </section>
  );
}
