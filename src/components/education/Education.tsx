import { education } from "@/config/education";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback, SectionHeader } from "@/components/SectionHeader";
import { PinCard } from "@/components/cards/PinCard";
import "./education.css";

/**
 * Education: one wide pinned card. Closed, the school, degree and GPA; open, honors, leadership and coursework.
 */

export default function Education() {
  const s = education.school;
  return (
    <section id="education" className="sx ed" aria-labelledby="ed-heading">
      <RevealFallback />
      <RevealScope className="sx-inner">
        <SectionHeader id="ed-heading" eyebrow={education.eyebrow} heading={education.heading} intro={education.intro} />

        <PinCard
          theme="purple"
          reveal={0.1}
          header={
            <>
              <span className="pc-num">{s.gpa} GPA</span>
              <span className="pc-title">{s.name}</span>
              <span className="pc-desc">
                {s.degree} · {s.when} · {s.where}
              </span>
            </>
          }
        >
          <div className="ed-cols">
            <div>
              <p className="pc-label">Honors</p>
              <ul className="ed-list">
                {s.honors.map((h) => (
                  <li key={h.title}>
                    <b>{h.title}</b>
                    <span>{h.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="pc-label">Leadership</p>
              <ul className="ed-list">
                <li>
                  <b>{s.leadership.title}</b>
                  <span>{s.leadership.detail}</span>
                </li>
              </ul>
            </div>
            <div>
              <p className="pc-label">Coursework</p>
              <p className="sx-tags">
                {s.coursework.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </p>
            </div>
          </div>
        </PinCard>
      </RevealScope>
    </section>
  );
}
