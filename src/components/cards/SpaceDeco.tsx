import "./space-deco.css";

/**
 * A small piece of sky for a card's empty bottom-left corner, drawn in the site's palette: a ringed planet
 * (the laptop's amber), a spiral galaxy (moonlight), a comet (a warm tail), a crescent moon, a constellation,
 * or a planet with a moon in orbit. Each moves slowly: the planet bobs, the galaxy turns, the comet glides,
 * the moon sways, the constellation's lines march and its stars twinkle, the little moon goes round.
 * Purely decorative.
 *
 * `uid` keeps the gradient ids unique when several cards are on the page.
 */

export type SpaceKind = "planet" | "galaxy" | "comet" | "moon" | "constellation" | "orbit";

function Planet({ uid }: { uid: string }) {
  return (
    <svg className="sd-svg" viewBox="0 0 120 120">
      <defs>
        <radialGradient id={`${uid}-body`} cx="36%" cy="30%" r="72%">
          <stop offset="0" stopColor="#ffe6c2" />
          <stop offset="0.3" stopColor="#ffb77e" />
          <stop offset="0.62" stopColor="#c46a52" />
          <stop offset="1" stopColor="#2a2140" />
        </radialGradient>
        <linearGradient id={`${uid}-ring`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#efe7d8" stopOpacity="0.1" />
          <stop offset="0.5" stopColor="#efe7d8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#efe7d8" stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0" stopColor="#ffc98a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffc98a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="52" fill={`url(#${uid}-glow)`} />
      <g transform="rotate(-18 60 62)">
        {/* the ring's far side, behind the planet */}
        <ellipse cx="60" cy="62" rx="54" ry="13" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="3" />
      </g>
      <circle cx="60" cy="60" r="30" fill={`url(#${uid}-body)`} />
      {/* two soft bands across the planet */}
      <path d="M33 54 Q60 47 87 54" fill="none" stroke="#fff1dc" strokeOpacity="0.18" strokeWidth="3" />
      <path d="M31 66 Q60 60 89 66" fill="none" stroke="#2a2140" strokeOpacity="0.25" strokeWidth="4" />
      <g transform="rotate(-18 60 62)">
        {/* the ring's near side, in front of the planet */}
        <path d="M6 62 A54 13 0 0 0 114 62" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="3" />
      </g>
      <circle cx="103" cy="30" r="3.2" fill="#efe7d8" opacity="0.85" />
    </svg>
  );
}

function Galaxy({ uid }: { uid: string }) {
  const dots = [
    [78, 50, 1.4], [86, 64, 1.1], [82, 80, 1.5], [68, 92, 1.1], [50, 96, 1.3], [40, 70, 1.2],
    [42, 54, 1.4], [34, 40, 1.1], [52, 28, 1.3], [70, 24, 1.1], [90, 40, 1], [28, 82, 1],
  ];
  return (
    <svg className="sd-svg" viewBox="0 0 120 120">
      <defs>
        <radialGradient id={`${uid}-core`}>
          <stop offset="0" stopColor="#fff6e2" />
          <stop offset="0.25" stopColor="#dfe5ff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#b9c8ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-arm`} x1="0" x2="1">
          <stop offset="0" stopColor="#b9c8ff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#d4b5ff" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      {/* seen at a slant: a flattened disc, turning slowly */}
      <g transform="translate(60 60) rotate(-24) scale(1 0.62) translate(-60 -60)">
        <g className="sd-spin">
          <circle cx="60" cy="60" r="46" fill={`url(#${uid}-core)`} opacity="0.35" />
          {[0, 180].map((a) => (
            <g key={a} transform={`rotate(${a} 60 60)`}>
              <path d="M60 60 C74 46 96 54 94 76 C92 98 62 108 38 96" fill="none" stroke={`url(#${uid}-arm)`} strokeWidth="10" strokeOpacity="0.28" strokeLinecap="round" />
              <path d="M60 60 C74 46 96 54 94 76 C92 98 62 108 38 96" fill="none" stroke={`url(#${uid}-arm)`} strokeWidth="2.6" strokeOpacity="0.75" strokeLinecap="round" />
            </g>
          ))}
          {dots.map(([x, y, r], k) => (
            <circle key={k} cx={x} cy={y} r={r} fill="#efe7d8" opacity="0.8" />
          ))}
          <circle cx="60" cy="60" r="12" fill={`url(#${uid}-core)`} />
        </g>
      </g>
    </svg>
  );
}

function Comet({ uid }: { uid: string }) {
  return (
    <svg className="sd-svg" viewBox="0 0 140 100">
      <defs>
        <linearGradient id={`${uid}-tail`} x1="104" y1="30" x2="8" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd9a6" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#ffc98a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffc98a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-tail2`} x1="104" y1="30" x2="20" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#b9c8ff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#b9c8ff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-head`}>
          <stop offset="0" stopColor="#fff6e2" />
          <stop offset="0.4" stopColor="#ffe2b8" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffc98a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="sd-glide">
        <path d="M104 25 L6 94 L108 35 Z" fill={`url(#${uid}-tail)`} />
        <path d="M104 27 L18 66 L106 33 Z" fill={`url(#${uid}-tail2)`} />
        <circle cx="106" cy="30" r="14" fill={`url(#${uid}-head)`} />
        <circle cx="106" cy="30" r="4" fill="#fff6e2" />
      </g>
      {[
        [30, 22, 4],
        [124, 70, 3],
        [62, 12, 2.4],
      ].map(([x, y, s], k) => (
        <path
          key={k}
          className="sd-twinkle"
          style={{ animationDelay: `${k * 0.9}s` }}
          transform={`translate(${x} ${y}) scale(${s / 10})`}
          d="M0 -10C0.5 -3 3 -0.5 10 0C3 0.5 0.5 3 0 10C-0.5 3 -3 0.5 -10 0C-3 -0.5 -0.5 -3 0 -10Z"
          fill="#efe7d8"
        />
      ))}
    </svg>
  );
}

const SPARKLE = "M0 -10C0.5 -3 3 -0.5 10 0C3 0.5 0.5 3 0 10C-0.5 3 -3 0.5 -10 0C-3 -0.5 -0.5 -3 0 -10Z";

function Moon({ uid }: { uid: string }) {
  return (
    <svg className="sd-svg" viewBox="0 0 120 120">
      <defs>
        <radialGradient id={`${uid}-face`} cx="40%" cy="38%" r="70%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.55" stopColor="#efe7d8" />
          <stop offset="1" stopColor="#c9bca6" />
        </radialGradient>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0" stopColor="#efe7d8" stopOpacity="0.3" />
          <stop offset="1" stopColor="#efe7d8" stopOpacity="0" />
        </radialGradient>
        {/* the dark side bites the crescent out of the full disc */}
        <mask id={`${uid}-cres`}>
          <rect width="120" height="120" fill="#fff" />
          <circle cx="74" cy="50" r="28" fill="#000" />
        </mask>
      </defs>
      <circle cx="56" cy="60" r="50" fill={`url(#${uid}-glow)`} />
      <g mask={`url(#${uid}-cres)`}>
        <circle cx="56" cy="60" r="32" fill={`url(#${uid}-face)`} />
        <circle cx="40" cy="70" r="5" fill="#b8aa92" opacity="0.45" />
        <circle cx="47" cy="84" r="3" fill="#b8aa92" opacity="0.4" />
        <circle cx="34" cy="55" r="2.6" fill="#b8aa92" opacity="0.4" />
      </g>
      <path className="sd-twinkle" transform="translate(98 86) scale(0.32)" d={SPARKLE} fill="#efe7d8" />
      <path className="sd-twinkle" style={{ animationDelay: "1.2s" }} transform="translate(92 22) scale(0.22)" d={SPARKLE} fill="#ffd9a6" />
    </svg>
  );
}

function Constellation({ uid }: { uid: string }) {
  const stars: [number, number, number][] = [
    [14, 78, 4.2],
    [38, 60, 3],
    [58, 70, 3.6],
    [76, 44, 4.8],
    [104, 52, 3.2],
    [92, 20, 3.6],
  ];
  const line = "M14 78 L38 60 L58 70 L76 44 L104 52 M76 44 L92 20";
  return (
    <svg className="sd-svg" viewBox="0 0 120 100">
      <defs>
        <radialGradient id={`${uid}-halo`}>
          <stop offset="0" stopColor="#b9c8ff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#b9c8ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={line} fill="none" stroke="#efe7d8" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 4" className="sd-march" />
      {stars.map(([x, y, r], k) => (
        <g key={k}>
          <circle cx={x} cy={y} r={r * 2.6} fill={`url(#${uid}-halo)`} />
          <path
            className="sd-twinkle"
            style={{ animationDelay: `${k * 0.55}s` }}
            transform={`translate(${x} ${y}) scale(${r / 10})`}
            d={SPARKLE}
            fill={k === 3 ? "#ffd9a6" : "#efe7d8"}
          />
        </g>
      ))}
    </svg>
  );
}

function Orbit({ uid }: { uid: string }) {
  // the moon's path: the orbit ellipse, as a path it can follow
  const path = "M8 60 A52 16 0 1 0 112 60 A52 16 0 1 0 8 60";
  return (
    <svg className="sd-svg" viewBox="0 0 120 120">
      <defs>
        <radialGradient id={`${uid}-body`} cx="36%" cy="30%" r="72%">
          <stop offset="0" stopColor="#eef0ff" />
          <stop offset="0.35" stopColor="#b9c8ff" />
          <stop offset="0.7" stopColor="#7a6fc0" />
          <stop offset="1" stopColor="#221c3e" />
        </radialGradient>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0" stopColor="#b9c8ff" stopOpacity="0.32" />
          <stop offset="1" stopColor="#b9c8ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="48" fill={`url(#${uid}-glow)`} />
      <g transform="rotate(-16 60 60)">
        <path d={path} fill="none" stroke="#efe7d8" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="2 5" />
        <circle cx="60" cy="60" r="22" fill={`url(#${uid}-body)`} transform="rotate(16 60 60)" />
        <circle className="sd-orbiter" r="4.2" fill="#ffd9a6" style={{ offsetPath: `path("${path}")` }} />
      </g>
    </svg>
  );
}

export function SpaceDeco({ kind, uid }: { kind: SpaceKind; uid: string }) {
  const art =
    kind === "planet" ? (
      <Planet uid={uid} />
    ) : kind === "galaxy" ? (
      <Galaxy uid={uid} />
    ) : kind === "comet" ? (
      <Comet uid={uid} />
    ) : kind === "moon" ? (
      <Moon uid={uid} />
    ) : kind === "constellation" ? (
      <Constellation uid={uid} />
    ) : (
      <Orbit uid={uid} />
    );
  return (
    <span className="sd" data-kind={kind}>
      {art}
    </span>
  );
}
