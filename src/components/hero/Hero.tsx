"use client";

import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { SCENE_BASE, site } from "@/config/site";
import { ResumeModal } from "@/components/ResumeModal";
import {
  ART_H,
  ART_W,
  LAPTOP,
  WIRES,
  artBox,
  easeFor,
  headlineSize,
  lift,
  warmMix,
  type TextRect,
} from "./scene";
import "./hero.css";

/**
 * The hero. Structure from Brusha: a navbar whose wordmark is formed by a warm line at the centre of the
 * screen and then flies into place, links and a call to action, a headline, a description and two calls to
 * action. The scene follows Cloud Ledge's idea with original art (painted in code by scripts/scene/): a night
 * scene with the headline set between its layers (moonlit clouds behind, the clifftop and pole in front),
 * pointer parallax, drifting clouds, a breathing laptop glow and letters that catch the light.
 *
 * Order on first load: T E B I forms at the centre and travels into the navbar, then the scene builds in.
 * Later loads in the same browser session skip the wordmark intro. prefers-reduced-motion shows everything
 * at once, without parallax or light.
 */

// ---------- timing (seconds) ----------

/** The wordmark intro, from the moment the fonts are ready. */
const INTRO = {
  /** Size of the wordmark at the screen centre. */
  centreScale: { desktop: 2.7, mobile: 2 },
  /** The line: draws, holds, then erases left to right (keyframes tb-line: draw 0-34%, erase 42-100%). */
  line: { delay: 0.25, span: 2.1 },
  /** How far along the erase each letter forms. */
  letterAt: [0.1, 0.36, 0.62, 0.86],
  move: { delay: 2.55, duration: 1.05 },
  links: { start: 3.15, stagger: 0.07 },
  cta: 3.45,
  /** The scene starts building as the wordmark leaves the centre. */
  scene: 2.45,
};
const ERASE_START = INTRO.line.delay + 0.42 * INTRO.line.span;
const ERASE_LEN = 0.58 * INTRO.line.span;

/** Return visits in the same session: no intro, a short fade. */
const SKIP = { letter: 0.06, links: 0.18, stagger: 0.05, cta: 0.38, scene: 0 };

/** Scene build-in beats, from the moment the scene starts. */
const BEAT = { sky: 0, land: 0.35, eyebrow: 0.7, word: 1.0, glow: 1.5, desc: 1.7, cta: 1.95, foot: 2.25 };
const LETTER_STEP = 0.035;

const SESSION_KEY = "tebi-intro-seen";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

type IntroMode = "pending" | "play" | "skip" | "off";

function d(s: number, rise?: string): CSSProperties {
  const st: Record<string, string> = { "--d": `${s.toFixed(2)}s` };
  if (rise) st["--rise"] = rise;
  return st as CSSProperties;
}

// ---------- the wordmark ----------

function Wordmark({ intro, onLineStart }: { intro: IntroMode; onLineStart: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);

  // Measures the navbar slot before the first paint, then starts from the screen centre and travels back
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || intro !== "play") return;
    el.style.transform = "none";
    const r = el.getBoundingClientRect();
    const big = window.innerWidth < 768 ? INTRO.centreScale.mobile : INTRO.centreScale.desktop;
    const from = `translate(${window.innerWidth / 2 - (r.left + r.width / 2)}px, ${
      window.innerHeight / 2 - (r.top + r.height / 2)
    }px) scale(${big})`;
    el.style.transform = from;
    const move = el.animate([{ transform: from }, { transform: "translate(0px, 0px) scale(1)" }], {
      delay: INTRO.move.delay * 1000,
      duration: INTRO.move.duration * 1000,
      easing: EASE_OUT,
      fill: "forwards",
    });
    move.onfinish = () => {
      el.style.transform = "";
      move.cancel();
    };
    return () => move.cancel();
  }, [intro]);

  const letterDelay = (i: number) =>
    intro === "play" ? ERASE_START + INTRO.letterAt[i] * ERASE_LEN : SKIP.letter * i;

  return (
    <span
      ref={ref}
      className="tb-logo"
      style={
        {
          "--tb-line-delay": `${INTRO.line.delay}s`,
          "--tb-line-span": `${INTRO.line.span}s`,
        } as CSSProperties
      }
    >
      <svg className="tb-introline" viewBox="0 0 400 118" preserveAspectRatio="none" aria-hidden="true">
        <path
          pathLength={1}
          onAnimationStart={onLineStart}
          d="M-6 84 C 18 84, 34 34, 66 30 C 98 26, 112 70, 84 76 C 58 81, 54 46, 98 42 C 156 36, 186 88, 246 76 C 296 66, 318 44, 360 50 C 384 54, 398 70, 410 66"
        />
      </svg>
      <span className="tb-mark" aria-hidden="true">
        {site.wordmark.map((l, i) => (
          <span key={i} style={d(letterDelay(i))}>
            {l}
          </span>
        ))}
      </span>
    </span>
  );
}

// ---------- the hero ----------

export default function Hero() {
  const { hero } = site;

  const rootRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const landRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0, inside: false, last: -1e9 });

  const [intro, setIntro] = useState<IntroMode>("pending");
  const [sceneGate, setSceneGate] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [loaded, setLoaded] = useState({ sky: false, cliff: false });
  const [imgTimeout, setImgTimeout] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0, text: [] as TextRect[], foot: 0, lastTop: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  // the headline as lines of letters, numbered across lines (the light treats them as one set)
  const lines = useMemo(() => {
    let n = 0;
    return hero.headline.map((line) => Array.from(line).map((ch) => ({ ch, i: n++ })));
  }, [hero.headline]);
  const letterCount = lines.reduce((a, l) => a + l.length, 0);

  const box = size.w > 0 && size.text.length ? artBox(size.w, size.h, size.text, size.foot, size.lastTop) : null;
  const ready = fontsReady && sceneGate && ((loaded.sky && loaded.cliff) || imgTimeout) && box !== null;

  // fonts first (the wordmark and the headline are measured in their real faces), then decide how the intro
  // plays: in full on the first visit of a session, short after that, not at all for reduced motion
  useEffect(() => {
    let done = false;
    let gate = 0;
    const finish = () => {
      if (done) return;
      done = true;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let seen = false;
      try {
        seen = sessionStorage.getItem(SESSION_KEY) === "1";
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* storage blocked: always play */
      }
      const m: IntroMode = reduce ? "off" : seen ? "skip" : "play";
      setFontsReady(true);
      setIntro(m);
      // a full intro opens the scene from the line's own clock (onLineStart); this is only the fallback
      gate = window.setTimeout(() => setSceneGate(true), (m === "play" ? INTRO.scene + 2 : SKIP.scene) * 1000);
    };
    const timer = window.setTimeout(finish, 2000);
    if (document.fonts?.ready) document.fonts.ready.then(finish, finish);
    else finish();
    return () => {
      done = true;
      window.clearTimeout(timer);
      window.clearTimeout(gate);
    };
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setImgTimeout(true), 5000);
    return () => window.clearTimeout(t);
  }, []);

  // layout: headline size from the card, then where the copy sits (read from the static front layer)
  useEffect(() => {
    const el = cardRef.current;
    const root = rootRef.current;
    if (!el || !root || !fontsReady) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const g = ghostRef.current;
      if (!g) return;
      root.style.setProperty("--tb-ws", "100px");
      const longest = Math.max(...Array.from(g.querySelectorAll(".tb-line")).map((n) => n.getBoundingClientRect().width));
      root.style.setProperty("--tb-ws", `${headlineSize(r.width, r.height, longest).toFixed(2)}px`);
      const rel = (n: Element | null | undefined): TextRect => {
        const b = n ? n.getBoundingClientRect() : r;
        return { l: b.left - r.left, r: b.right - r.left, t: b.top - r.top, b: b.bottom - r.top };
      };
      const lineEls = g.querySelectorAll(".tb-line");
      const lastTop = lineEls.length ? lineEls[lineEls.length - 1].getBoundingClientRect().top - r.top : 0;
      const text = [rel(g.querySelector(".tb-headline")), rel(g.querySelector(".tb-eyebrow")), rel(sideRef.current)];
      const fb = footRef.current?.getBoundingClientRect();
      const foot = fb ? (fb.top + fb.bottom) / 2 - r.top : r.height;
      setSize((s) => {
        const same =
          Math.abs(s.w - r.width) < 0.5 &&
          Math.abs(s.h - r.height) < 0.5 &&
          Math.abs(s.foot - foot) < 0.5 &&
          Math.abs(s.lastTop - lastTop) < 0.5 &&
          s.text.length === text.length &&
          s.text.every(
            (t, i) =>
              Math.abs(t.b - text[i].b) < 0.5 && Math.abs(t.l - text[i].l) < 0.5 && Math.abs(t.r - text[i].r) < 0.5,
          );
        return same ? s : { w: r.width, h: r.height, text, foot, lastTop };
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (sideRef.current) ro.observe(sideRef.current);
    return () => ro.disconnect();
  }, [fontsReady]);

  // pointer parallax, the laptop glow answering the pointer, and letters that catch the light
  useEffect(() => {
    const card = cardRef.current;
    if (!card || !ready || !box) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const p = pointer.current;
    let visible = true;
    const io = new IntersectionObserver((e) => (visible = e[0].isIntersecting));
    io.observe(card);
    const k = lettersRef.current.map(() => 0);
    let centres: { x: number; y: number }[] = [];
    let head = { l: 0, r: 0, h: 1 };
    let boost = 0;
    let measuredAt = -1;
    const settle = (BEAT.word + letterCount * LETTER_STEP + 1.3) * 1000;
    const measureLetters = () => {
      const cr = card.getBoundingClientRect();
      const ls = lettersRef.current;
      centres = ls.map((el) => {
        if (!el) return { x: -1e9, y: -1e9 };
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 - cr.left, y: r.top + r.height / 2 - cr.top };
      });
      const valid = ls.filter(Boolean) as HTMLSpanElement[];
      if (valid.length) {
        const rs = valid.map((el) => el.getBoundingClientRect());
        head = {
          l: Math.min(...rs.map((r) => r.left)) - cr.left,
          r: Math.max(...rs.map((r) => r.right)) - cr.left,
          h: rs[0].height,
        };
      }
    };
    const start = performance.now();
    let prev = start;
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = now - prev;
      prev = now;
      if (!visible || document.hidden) return;
      if (now - start > settle && measuredAt < 0) {
        measureLetters();
        measuredAt = now;
      }
      const e = easeFor(dt, 0.07);
      p.x += (p.tx - p.x) * e;
      p.y += (p.ty - p.y) * e;
      const w = card.clientWidth || 1;
      const h = card.clientHeight || 1;
      const ax = p.inside ? (p.x / w) * 2 - 1 : 0;
      const ay = p.inside ? (p.y / h) * 2 - 1 : 0;
      if (skyRef.current) skyRef.current.style.transform = `translate3d(${(-ax * 6).toFixed(2)}px,${(-ay * 4).toFixed(2)}px,0)`;
      if (wordRef.current) wordRef.current.style.transform = `translate3d(${(-ax * 11).toFixed(2)}px,${(-ay * 6).toFixed(2)}px,0)`;
      if (landRef.current) landRef.current.style.transform = `translate3d(${(-ax * 20).toFixed(2)}px,${(-ay * 11).toFixed(2)}px,0)`;

      // the laptop brightens as the pointer comes near the figure
      const lx0 = box.x + LAPTOP.x * box.s - ax * 20;
      const ly0 = box.y + LAPTOP.y * box.s - ay * 11;
      const near = p.inside ? Math.exp(-((Math.hypot(p.x - lx0, p.y - ly0) / (150 * Math.max(0.6, box.s))) ** 2)) : 0;
      boost += (near - boost) * easeFor(dt, 0.06);
      if (glowRef.current) glowRef.current.style.setProperty("--tb-boost", boost < 0.003 ? "0" : boost.toFixed(3));

      if (measuredAt < 0) return;
      const ls = lettersRef.current;
      const ke = easeFor(dt, 0.09);
      const lh = head.h || 1;
      const pointing = p.inside && now - p.last < 3000;
      let sweepX = -1e9;
      let sweepS = 0;
      if (!pointing) {
        // a slow light sweep across the headline when nobody is pointing
        const t = ((now - measuredAt) % 9000) / 3600;
        if (t >= 0 && t <= 1) {
          const s = t * t * (3 - 2 * t);
          const span = head.r - head.l;
          sweepX = head.l - span * 0.15 + s * span * 1.3;
          sweepS = 0.85 * Math.sin(Math.PI * t);
        }
      }
      for (let i = 0; i < ls.length; i++) {
        const el = ls[i];
        const c = centres[i];
        if (!el || !c) continue;
        let target = 0;
        let dir = 1;
        if (pointing) {
          const dx = (c.x - p.x) / (lh * 0.9);
          const dy = (c.y - p.y) / (lh * 1.1);
          target = lift(Math.hypot(dx, dy));
          dir = dx > 0 ? 1 : -1;
        } else if (sweepX > -1e8) {
          const dx = (c.x - sweepX) / (lh * 0.9);
          target = lift(dx) * sweepS;
          dir = dx > 0 ? 1 : -1;
        }
        k[i] += (target - k[i]) * ke;
        const v = k[i] < 0.002 ? 0 : k[i];
        el.style.transform = v ? `translateY(${(-v * 0.075).toFixed(4)}em) rotate(${(dir * v * 3.2).toFixed(3)}deg)` : "";
        el.style.color = v ? warmMix(v * 0.9) : "";
        el.style.fontVariationSettings = v ? `"opsz" 144, "SOFT" ${(v * 100).toFixed(1)}, "WONK" 1` : "";
      }
    };
    raf = requestAnimationFrame(tick);
    const onResize = () => {
      if (measuredAt > 0) measureLetters();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
    // box changes only with size; depending on its numbers keeps the loop from restarting every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, size.w, size.h, box?.s, box?.x, box?.y, letterCount]);

  // the phone menu closes on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const p = pointer.current;
    if (!p.inside) {
      p.x = r.width / 2;
      p.y = r.height / 2;
    }
    p.tx = e.clientX - r.left;
    p.ty = e.clientY - r.top;
    p.inside = true;
    p.last = performance.now();
  };
  const onLeave = () => {
    const p = pointer.current;
    p.inside = false;
    p.tx = p.x;
    p.ty = p.y;
  };
  // The intro line's CSS animation has really started (after its delay): open the scene in step with it,
  // even if the first frames were late (a busy main thread delays CSS animations but not timers)
  const lineStarted = useRef(false);
  const onLineStart = () => {
    if (lineStarted.current) return;
    lineStarted.current = true;
    window.setTimeout(() => setSceneGate(true), (INTRO.scene - INTRO.line.delay) * 1000);
  };

  // a cached painting can finish before React attaches onLoad, so each one is also checked as it mounts
  const markLoaded = (k: "sky" | "cliff") => setLoaded((l) => (l[k] ? l : { ...l, [k]: true }));
  const imgRef = (k: "sky" | "cliff") => (el: HTMLImageElement | null) => {
    if (el?.complete) markLoaded(k);
  };

  const openResume = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    setResumeOpen(true);
  };

  const boxStyle: CSSProperties = box
    ? { left: box.x, top: box.y, width: box.w, height: box.h }
    : { visibility: "hidden" };
  const imgW = box ? Math.round(box.w) : ART_W;
  const imgH = box ? Math.round(box.h) : ART_H;
  const glowD = box ? 520 * box.s : 0;

  // navbar timings depend on how the intro plays
  const linkDelay = (i: number) =>
    intro === "play" ? INTRO.links.start + i * INTRO.links.stagger : SKIP.links + i * SKIP.stagger;
  const ctaDelay = intro === "play" ? INTRO.cta : SKIP.cta;

  // the visible headline is the page's h1; the measuring copy in the front layer is a plain paragraph
  const head = (real: boolean, HeadTag: "h1" | "p" = real ? "h1" : "p") => (
    <div ref={real ? undefined : ghostRef} className={`tb-head${real ? "" : " tb-ghost"}`} aria-hidden={real ? undefined : true}>
      <p className="tb-eyebrow tb-in" style={d(BEAT.eyebrow)}>
        {hero.eyebrow}
      </p>
      <HeadTag className="tb-headline" aria-label={real ? hero.headline.join(" ") : undefined}>
        {lines.map((line, li) => (
          <span key={li} className="tb-line" style={{ width: "max-content" }} aria-hidden={real ? true : undefined}>
            {line.map(({ ch, i }) =>
              real ? (
                <span key={i} className="tb-ch tb-in" style={d(BEAT.word + i * LETTER_STEP, "0.32em")}>
                  <span
                    className="tb-ci"
                    ref={(el) => {
                      lettersRef.current[i] = el;
                    }}
                  >
                    {ch === " " ? " " : ch}
                  </span>
                </span>
              ) : (
                <Fragment key={i}>{ch === " " ? " " : ch}</Fragment>
              ),
            )}
          </span>
        ))}
      </HeadTag>
    </div>
  );

  return (
    <section ref={rootRef} id="top" className="tb-hero" data-ready={ready ? "true" : "false"} data-intro={intro}>
      {/* without JavaScript, show everything */}
      <noscript>
        <style>{`.tb-hero .tb-in,.tb-hero .tb-nin,.tb-hero .tb-mark span{opacity:1!important}.tb-hero .tb-l{visibility:visible!important}`}</style>
      </noscript>

      <div ref={cardRef} className="tb-card" onPointerMove={onMove} onPointerLeave={onLeave}>
        {/* back: sky and the cloud sea, drifting */}
        <div ref={skyRef} className="tb-l" style={boxStyle} aria-hidden="true">
          <div className="tb-drift">
            {/* eslint-disable-next-line @next/next/no-img-element -- sized by the scene layout, not next/image */}
            <img
              className="tb-in tb-fade"
              style={{ ...d(BEAT.sky), width: imgW, height: imgH }}
              ref={imgRef("sky")}
              src={`${SCENE_BASE}sky.webp`}
              width={imgW}
              height={imgH}
              alt=""
              draggable={false}
              decoding="async"
              fetchPriority="high"
              onLoad={() => markLoaded("sky")}
              onError={() => markLoaded("sky")}
            />
          </div>
        </div>
        <div className="tb-mist tb-in tb-fade" aria-hidden="true" style={d(BEAT.sky + 0.5)}>
          <i />
          <i />
        </div>

        {/* middle: the headline, in the sky, behind the clifftop */}
        <div ref={wordRef} className="tb-grid">
          {head(true)}
        </div>

        {/* front: the clifftop, its wires and the laptop light */}
        <div ref={landRef} className="tb-l" style={boxStyle} aria-hidden="true">
          <div className="tb-in" style={{ ...d(BEAT.land, "44px"), position: "absolute", inset: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- sized by the scene layout, not next/image */}
            <img
              style={{ width: imgW, height: imgH }}
              ref={imgRef("cliff")}
              src={`${SCENE_BASE}cliff.webp`}
              width={imgW}
              height={imgH}
              alt=""
              draggable={false}
              decoding="async"
              fetchPriority="high"
              onLoad={() => markLoaded("cliff")}
              onError={() => markLoaded("cliff")}
            />
            <svg className="tb-wires" viewBox={`0 0 ${ART_W} ${ART_H}`} preserveAspectRatio="none">
              <g className="tb-sway">
                {WIRES.map(([x1, y1, x2, y2, sag], i) => (
                  <path
                    key={i}
                    pathLength={1}
                    d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`}
                  />
                ))}
              </g>
            </svg>
            {box ? (
              <div
                ref={glowRef}
                className="tb-glow tb-in tb-fade"
                style={{
                  ...d(BEAT.glow),
                  left: LAPTOP.x * box.s - glowD / 2,
                  top: LAPTOP.y * box.s - glowD / 2,
                  width: glowD,
                  height: glowD,
                }}
              >
                <div className="tb-glow-boost">
                  <i />
                  <b />
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="tb-grain" aria-hidden="true" />
        <div className="tb-vig" aria-hidden="true" />

        {/* front-most: the copy */}
        <div className="tb-grid">
          {head(false)}
          <div ref={sideRef} className="tb-side">
            <p className="tb-desc tb-in" style={d(BEAT.desc)}>
              {hero.description}
            </p>
            <div className="tb-ctas tb-in" style={d(BEAT.cta)}>
              <a className="tb-cta" href={hero.primaryCta.href}>
                {hero.primaryCta.label}
                <ArrowRight aria-hidden strokeWidth={1.8} />
              </a>
              <a className="tb-link" href={site.resumePdf} onClick={openResume} aria-haspopup="dialog">
                {hero.secondaryCta.label}
              </a>
            </div>
          </div>
          <div ref={footRef} className="tb-foot">
            <span className="tb-avail tb-in" style={d(BEAT.foot)}>
              <span className="tb-dot" aria-hidden="true" />
              <span className="tb-avail-long">{hero.availability}</span>
              <span className="tb-avail-short">{hero.availabilityShort}</span>
            </span>
            <span className="tb-note tb-in" style={d(BEAT.foot + 0.1)}>
              {site.location}
            </span>
            <span className="tb-focus tb-in" style={d(BEAT.foot + 0.2)}>
              {hero.focus.map((s, i) => (
                <Fragment key={s}>
                  {i ? <i aria-hidden="true" /> : null}
                  {s}
                </Fragment>
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* navbar */}
      <header className="tb-nav">
        <a href="#top" className="tb-home" aria-label={`${site.name}, home`}>
          <Wordmark intro={intro} onLineStart={onLineStart} />
        </a>
        <div className="tb-right">
          <nav aria-label="Primary">
            <ul className="tb-links">
              {site.nav.map((link, i) => (
                <li key={link.label} className="tb-nin" style={d(linkDelay(i))}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="tb-nin" style={d(ctaDelay)}>
            <a className="tb-navcta" href={hero.navCta.href}>
              {hero.navCta.label}
              <ArrowRight aria-hidden strokeWidth={1.8} />
            </a>
          </div>
          <button
            type="button"
            className="tb-burger tb-nin"
            style={d(ctaDelay)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="tb-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
        <ul id="tb-menu" className="tb-menu" data-open={menuOpen ? "true" : "false"} aria-hidden={!menuOpen}>
          {site.nav.map((link) => (
            <li key={link.label}>
              <a href={link.href} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <button type="button" tabIndex={menuOpen ? 0 : -1} onClick={openResume}>
              Résumé
            </button>
          </li>
        </ul>
      </header>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </section>
  );
}
