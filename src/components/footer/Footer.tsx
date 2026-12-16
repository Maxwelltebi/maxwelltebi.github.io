import { ArrowUp } from "lucide-react";
import { SCENE_BASE, site } from "@/config/site";
import "@/components/contact/contact.css";

/**
 * The footer: the hero's clifftop again, at dawn, the night over. Wordmark, the same links as the navbar,
 * and back to top (back to night).
 */
export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="ft">
      <div className="ft-sun" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative, cropped by CSS */}
      <img className="ft-scene ft-clouds" src={`${SCENE_BASE}sky.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative, cropped by CSS */}
      <img className="ft-scene" src={`${SCENE_BASE}cliff.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <div className="ft-scrim" aria-hidden="true" />
      <div className="ft-inner">
        <a className="ft-mark" href="#top" aria-label={`${site.name}, back to top`}>
          {site.wordmark.join("")}
        </a>
        <nav className="ft-nav" aria-label="Footer">
          <ul>
            {site.nav.map((n) => (
              <li key={n.href}>
                <a href={n.href}>{n.label}</a>
              </li>
            ))}
            <li>
              <a href={site.github} target="_blank" rel="noopener noreferrer">
                GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </nav>
        <a className="ft-top" href="#top">
          Back to night <ArrowUp size={14} aria-hidden="true" />
        </a>
        <p className="ft-note">
          <span>
            © {year} {site.name}
          </span>
          <span>{site.footer.note}</span>
        </p>
      </div>
    </footer>
  );
}
