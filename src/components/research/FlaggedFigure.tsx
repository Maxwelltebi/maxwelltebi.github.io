"use client";

import { useEffect, useRef, useState } from "react";
import { research } from "@/config/research";

/**
 * 500 dots, one per human-written text. Lit dots were wrongly flagged as AI: 55 when the detector must guess,
 * 6 when it can say "Undetermined". It starts on "guess" and switches once it has been on screen for a moment;
 * the two buttons let the reader flip between them.
 */

const { figure } = research;
const COLS = 25;
const BEFORE = Math.round(figure.total * 0.11); // 55
const AFTER = Math.round(figure.total * 0.012); // 6

/** A fixed scatter (seeded), so the server and the browser draw the same dots. */
function scatter() {
  let seed = 784; // mulberry32
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const idx = Array.from({ length: figure.total }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const kind = new Array<"" | "b" | "a">(figure.total).fill("");
  idx.slice(0, BEFORE).forEach((n, k) => (kind[n] = k < AFTER ? "a" : "b"));
  return kind;
}
const DOTS = scatter();

type Mode = "before" | "after";

export default function FlaggedFigure() {
  const ref = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<Mode>("after");
  const touched = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (touched.current) return io.disconnect();
        if (first) {
          first = false;
          // Already on screen when the page opened: just show the result.
          if (!e.isIntersecting) setMode("before");
          else return io.disconnect();
          return;
        }
        if (e.isIntersecting) {
          timer = window.setTimeout(() => {
            if (!touched.current) setMode("after");
            io.disconnect();
          }, 1100);
        } else window.clearTimeout(timer);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const pick = (m: Mode) => {
    touched.current = true;
    setMode(m);
  };
  const lit = mode === "before" ? BEFORE : AFTER;

  return (
    <figure ref={ref} className="rs-fig" data-mode={mode}>
      <figcaption className="rs-fig-head">
        <span className="rs-fig-label">Fig. 1</span>
        <span>{figure.caption}</span>
      </figcaption>

      <div className="rs-switch" role="group" aria-label="Compare">
        {(["before", "after"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => pick(m)}>
            <span className="rs-switch-rate">{figure[m].rate}</span>
            <span className="rs-switch-label">{figure[m].label}</span>
          </button>
        ))}
      </div>

      <div
        className="rs-dots"
        style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
        role="img"
        aria-label={`${lit} of ${figure.total} human-written texts wrongly flagged as AI`}
      >
        {DOTS.map((k, i) => (
          <span key={i} className={k ? `rs-dot ${k}` : "rs-dot"} style={k === "b" ? { ["--i" as string]: (i % 37) / 37 } : undefined} />
        ))}
      </div>

      <p className="rs-fig-note">
        <span className="rs-key" aria-hidden="true" />
        <span>
          <strong aria-live="polite">
            {lit} of {figure.total}
          </strong>{" "}
          wrongly flagged. {figure.note}
        </span>
      </p>
    </figure>
  );
}
