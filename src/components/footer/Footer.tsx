import { ArrowUp } from "lucide-react";
import { site } from "@/config/site";
import "@/components/contact/contact.css";

/** The footer: wordmark, the same links as the navbar, back to top. */
export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="ft">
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
          Back to top <ArrowUp size={14} aria-hidden="true" />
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
