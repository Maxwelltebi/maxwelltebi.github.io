/**
 * Everything personal on the site lives here, so changing a line of copy or a link never means
 * touching a component.
 */

export const site = {
  name: "Maxwell Tebi",
  /** The navbar wordmark, one letter per entry (the intro forms them one by one). */
  wordmark: ["T", "E", "B", "I"],
  role: "Full-stack engineer",
  location: "Salisbury, NC",
  email: "maxwelltebi2@gmail.com",
  github: "https://github.com/Maxwelltebi",
  linkedin: "https://www.linkedin.com/in/Maxwelltebi",
  resumePdf: "/resume/Maxwell_Tebi_Resume.pdf",

  nav: [
    { label: "Projects", href: "#work" },
    { label: "Experience", href: "#experience" },
    { label: "Education", href: "#education" },
    { label: "Contact", href: "#contact" },
  ],

  hero: {
    eyebrow: "Maxwell Tebi, full-stack engineer",
    /** One entry per line. */
    headline: ["I build", "quality software"],
    description:
      "CS & Math student at Livingstone College building tested systems, from AI-agent evaluation at Chronosphere to a hackathon platform used by 600+ people.",
    navCta: { label: "Get in touch", href: "#contact" },
    primaryCta: { label: "View my work", href: "#work" },
    secondaryCta: { label: "Résumé" },
    availability: "Open to Summer 2027 internships & research",
    availabilityShort: "Open to 2027 internships",
    focus: ["backend", "full-stack", "ML"],
  },

  contact: {
    eyebrow: "Contact",
    /** One entry per line; the last line is lit like the hero's headline. */
    heading: ["Let’s build", "something good"],
    body: "I’m looking for Summer 2027 internships and research roles in backend, full-stack and ML. Email is the fastest way to reach me.",
    portrait: "/contact/portrait.webp",
    portraitAlt: "Maxwell Tebi, in a dark jacket and tie, black and white",
  },

  footer: {
    note: "Designed and built by Maxwell Tebi. Next.js, hosted on GitHub Pages.",
  },
} as const;

/**
 * The two painted layers of the hero's night scene, both 1536 x 1024: sky.webp (sky, moon and cloud sea) and
 * cliff.webp (the clifftop, transparent above the land). Original, painted in code by scripts/scene/.
 * The footer shows the same two paintings again, at dawn.
 */
export const SCENE_BASE = "/scene/";
