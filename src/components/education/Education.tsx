import { education } from "@/config/education";
import { RevealScope } from "@/components/RevealScope";
import { RevealFallback, SectionHeader } from "@/components/SectionHeader";
import { PinCard } from "@/components/cards/PinCard";
import { SpaceDeco } from "@/components/cards/SpaceDeco";
import "./education.css";

/**
 * Education: one wide Monochrome card. Closed, the school, degree and GPA; open, honors, leadership and coursework.
 * In its corner, a planet with a little moon going round it.
 */

export default function Education() {
  const s = education.school;
  return (
    <section id="education" className="sx ed" aria-labelledby="ed-heading">
      <RevealFallback />
      <RevealScope className="sx-inner">
        <SectionHeader id="ed-heading" eyebrow={education.eyebrow} heading={education.heading} intro={education.intro} />

        <PinCard
          reveal={0.1}
          deco={<SpaceDeco kind="orbit" uid="sky-school" />}
          number={`${s.when} · ${s.where}`}
          title={s.name}
          headline={s.headline}
          desc={
            <p>
              {s.degree} · {s.gpa} GPA
            </p>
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
