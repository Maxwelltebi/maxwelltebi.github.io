"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Download, X, ZoomIn, ZoomOut } from "lucide-react";
import resume from "@/config/resume.json";
import { site } from "@/config/site";
import "./resume-modal.css";

/** Page width as a multiple of the window: fit, then larger (scrolls both ways). */
const ZOOMS = [1, 1.5, 2.2];

/**
 * The résumé, on the same page, in a scrollable window. It shows pre-rendered page images (the PDF itself
 * won't display inside a frame on most phones), with the PDF's links laid over them so they stay clickable,
 * and the full text for screen readers. Escape, the close button or a click outside closes it.
 *
 * To update: replace public/resume/Maxwell_Tebi_Resume.pdf and re-run the page render (see README).
 */
export function ResumeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [zoom, setZoom] = useState(0);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      d.showModal();
      document.documentElement.style.overflow = "hidden";
      d.querySelector<HTMLElement>(".rm-scroll")?.scrollTo({ top: 0 });
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const handleClose = useCallback(() => {
    document.documentElement.style.overflow = "";
    returnFocus.current?.focus?.();
    setZoom(0);
    onClose();
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      className="rm"
      aria-labelledby="rm-title"
      onClose={handleClose}
      onClick={(e) => {
        // a click on the backdrop (the dialog element itself, outside the panel) closes it
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      <div className="rm-panel">
        <header className="rm-bar">
          <h2 id="rm-title">Résumé</h2>
          <div className="rm-actions">
            <div className="rm-zoom" role="group" aria-label="Zoom">
              <button
                type="button"
                className="rm-close"
                aria-label="Zoom out"
                disabled={zoom === 0}
                onClick={() => setZoom((z) => Math.max(0, z - 1))}
              >
                <ZoomOut aria-hidden strokeWidth={1.8} />
              </button>
              <button
                type="button"
                className="rm-close"
                aria-label="Zoom in"
                disabled={zoom === ZOOMS.length - 1}
                onClick={() => setZoom((z) => Math.min(ZOOMS.length - 1, z + 1))}
              >
                <ZoomIn aria-hidden strokeWidth={1.8} />
              </button>
            </div>
            <a className="rm-btn" href={site.resumePdf} download="Maxwell_Tebi_Resume.pdf">
              <Download aria-hidden strokeWidth={1.8} />
              <span>Download PDF</span>
            </a>
            <button type="button" className="rm-close" aria-label="Close résumé" onClick={() => ref.current?.close()}>
              <X aria-hidden strokeWidth={1.8} />
            </button>
          </div>
        </header>
        <div
          className="rm-scroll"
          tabIndex={0}
          aria-label="Résumé pages"
          style={{ "--rm-zoom": ZOOMS[zoom] } as CSSProperties}
        >
          {resume.pages.map((p, i) => (
            <div key={p.src} className="rm-page" style={{ aspectRatio: `${p.width} / ${p.height}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
              <img src={p.src} width={p.width} height={p.height} alt={`Résumé page ${i + 1}`} loading="lazy" decoding="async" />
              {p.links.map((l) => (
                <a
                  key={l.href + l.x + l.y}
                  className="rm-hit"
                  href={l.href}
                  target={l.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  aria-label={l.href.replace(/^mailto:|^https?:\/\//, "")}
                  style={{ left: `${l.x}%`, top: `${l.y}%`, width: `${l.w}%`, height: `${l.h}%` }}
                />
              ))}
            </div>
          ))}
          <div className="sr-only">{resume.text}</div>
        </div>
      </div>
    </dialog>
  );
}
