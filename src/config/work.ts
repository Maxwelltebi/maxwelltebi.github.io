/**
 * The Projects section's content (the section keeps the id "work"). Every number here comes from the résumé;
 * keep them in step when it changes. Each project is one card; the card opens to show the rest.
 */

export interface Metric {
  value: string;
  label: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  id: string;
  kind: string;
  title: string;
  summary: string;
  /** The one number a closed card shows. Defaults to the first metric. */
  headline?: Metric;
  metrics: Metric[];
  points: string[];
  stack: string[];
  links: ProjectLink[];
  /** A screenshot shown in a browser-window frame, or a "diff" panel for work without one. */
  visual:
    | { type: "shot"; src: string; width: number; height: number; url: string; alt: string }
    | { type: "diff"; repo: string; ref: string; note?: string; lines: { sign: "+" | "~"; text: string }[] };
}

export const work = {
  eyebrow: "Projects",
  heading: "What I've built",
  intro:
    "A platform people use, an engine measured against real numbers, and a change to a refactoring tool other engineers rely on. Open a card for the details.",
  projects: [
    {
      id: "hackxperience",
      kind: "Hackathon platform · web + Android",
      title: "HackXperience",
      summary:
        "CIReN's hackathon platform. Participants apply, form teams, check in with a QR code, submit their projects and get judged, on the web or the Android app.",
      metrics: [
        { value: "600+", label: "users" },
        { value: "93", label: "teams" },
        { value: "$0", label: "per month to run" },
      ],
      points: [
        "Submissions freeze at the deadline for every team, with zero late edits.",
        "Fair judging across 11 judges: no duplicate scores, a log no one can edit, and adjustment for strict judges.",
      ],
      stack: ["Next.js", "TypeScript", "Node.js", "Supabase", "Expo", "Docker", "Amazon SES"],
      links: [{ label: "Visit the site", href: "https://hack.ciren.network" }],
      visual: {
        type: "shot",
        src: "/work/hackxperience.webp",
        width: 1152,
        height: 933,
        url: "hack.ciren.network",
        alt: "HackXperience home page: “Apply to CIReN hackathons and submit your project here.”",
      },
    },
    {
      id: "preloading",
      kind: "Video delivery · simulation",
      title: "Predictive Video Pre-loading Engine",
      summary:
        "Each night it decides which videos every city's server should store, from recent views and new releases. A live dashboard shows every play, hit and miss as it happens.",
      metrics: [
        { value: "+19%", label: "edge hit rate" },
        { value: "−15%", label: "average start time" },
        { value: "100K", label: "modeled plays" },
      ],
      points: [
        "Each play goes to the nearest server with a free stream, so a busy or missing server never blocks playback.",
        "A React and TypeScript dashboard fed by a FastAPI service, covered by 26 automated tests.",
      ],
      stack: ["Python", "FastAPI", "WebSockets", "TypeScript", "React"],
      links: [
        { label: "Try the live demo", href: "https://video-pre-loading-simulation.vercel.app/" },
        { label: "Code", href: "https://github.com/Maxwelltebi/netflix-pre-loading" },
      ],
      visual: {
        type: "shot",
        src: "/work/preloading-simulation.webp",
        width: 1526,
        height: 952,
        url: "video-pre-loading-simulation.vercel.app",
        alt: "Pre-loading simulation dashboard: city servers, the main storage, viewers and the hit rate.",
      },
    },
    {
      id: "piranha",
      kind: "Open source · Uber",
      title: "Piranha",
      summary:
        "Uber's Rust engine for automated refactoring. I added Method, Class and File scopes to unblock TypeScript refactoring rules (issue #784).",
      headline: { value: "3", label: "new rule scopes" },
      metrics: [],
      points: [
        "Fixed a quoting bug that broke TypeScript and Java refactors.",
        "Replaced a confusing crash with a clear error message.",
      ],
      stack: ["Rust", "tree-sitter"],
      links: [{ label: "Read PR #788", href: "https://github.com/uber/piranha/pull/788" }],
      visual: {
        type: "diff",
        repo: "uber/piranha",
        ref: "#788",
        note: "Unblocks issue #784: TypeScript refactoring rules",
        lines: [
          { sign: "+", text: "scope: Method" },
          { sign: "+", text: "scope: Class" },
          { sign: "+", text: "scope: File" },
          { sign: "~", text: "quoting fixed for TypeScript and Java" },
          { sign: "~", text: "clear error instead of a crash" },
        ],
      },
    },
  ] satisfies Project[],
};
