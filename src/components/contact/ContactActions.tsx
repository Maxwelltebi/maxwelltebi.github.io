"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, FileText } from "lucide-react";
import { site } from "@/config/site";
import { ResumeModal } from "@/components/ResumeModal";

/** The email (with a copy button), then GitHub, LinkedIn and the résumé window. */
export default function ContactActions() {
  const [copied, setCopied] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const timer = useRef(0);
  const linkRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // No clipboard access (old browser, or permission refused): select the address so it can be copied by hand.
      const link = linkRef.current;
      const sel = window.getSelection();
      if (link && sel) {
        const range = document.createRange();
        range.selectNodeContents(link);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  };

  return (
    <>
      <div className="ct-mail">
        <a ref={linkRef} className="ct-mail-link" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        <button type="button" className="ct-copy" onClick={copy} aria-label={copied ? "Email copied" : "Copy email"}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          <span aria-hidden="true">{copied ? "Copied" : "Copy"}</span>
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? "Email address copied" : ""}
        </span>
      </div>

      <ul className="ct-links">
        <li>
          <a href={site.github} target="_blank" rel="noopener noreferrer">
            GitHub <ArrowUpRight size={15} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <button type="button" onClick={() => setResumeOpen(true)} aria-haspopup="dialog">
            Résumé <FileText size={15} aria-hidden="true" />
          </button>
        </li>
      </ul>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </>
  );
}
