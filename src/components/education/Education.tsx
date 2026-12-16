import { education } from "@/config/education";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback, SectionHeader } from "@/components/SectionHeader";
import { StarCard } from "@/components/cards/StarCard";
import "./education.css";

/**
 * Education: one wide star card. Closed, the school, degree and GPA; open, honors, leadership and coursework.
 */

export default function Education() {
  const s = education.school;
  return (
    <section id="education" className="sx ed" aria-labelledby="ed-heading">
      <RevealFallback />
      <RevealScope className="sx-inner">
        <SectionHeader id="ed-heading" eyebrow={education.eyebrow} heading={education.heading} intro={education.intro} />

        <StarCard
          theme="nebula"
          reveal={0.1}
          header={
            <span className="ed-head">
              <span>
                <span className="sc-kicker">
                  {s.when} · {s.where}
                </span>
                <span className="sc-serif">{s.name}</span>
                <span className="sc-role">{s.degree}</span>
              </span>
              <span className="ed-gpa">
                <span className="ed-gpa-num">{s.gpa}</span>
                <span className="ed-gpa-label">GPA</span>
              </span>
            </span>
          }
        >
          <div className="ed-cols">
            <div>
              <p className="sc-label">Honors</p>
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
              <p className="sc-label">Leadership</p>
              <ul className="ed-list">
                <li>
                  <b>{s.leadership.title}</b>
                  <span>{s.leadership.detail}</span>
                </li>
              </ul>
            </div>
            <div>
              <p className="sc-label">Coursework</p>
              <p className="sx-tags">
                {s.coursework.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </p>
            </div>
          </div>
        </StarCard>
      </RevealScope>
    </section>
  );
}
