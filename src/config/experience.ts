/**
 * The Experience section's content: one card per role. Every number and title comes from the résumé; keep
 * them in step. The research role takes its numbers from research.ts, so the two never disagree.
 */

import { research } from "./research";

export interface Job {
  id: string;
  when: string;
  where: string;
  org: string;
  role: string;
  /** One or two sentences, shown on the closed card. */
  lede: string;
  /** The one number the closed card shows. */
  headline: { value: string; label: string };
  /** The headline result, shown as before → after when the card opens. `bar` draws it as a 0-100% meter. */
  meter: { label: string; from: string; to: string; note?: string; bar?: { from: number; to: number } };
  metrics: { value: string; label: string }[];
  points: string[];
  tags: string[];
}

export const experience = {
  eyebrow: "Experience",
  heading: "Where I've worked",
  intro: "An internship testing AI agents in production tooling, and machine learning research on AI-text detection.",

  jobs: [
    {
      id: "chronosphere",
      when: "May – Jul 2025",
      where: "Remote",
      org: "Chronosphere",
      role: "Software Engineer Intern",
      lede: "I built the testing system for Chronosphere's AI agent. Three teams required every change to the agent to pass it before merging.",
      headline: { value: "38% → 93%", label: "root-cause accuracy" },
      meter: {
        label: "Root-cause accuracy",
        from: "38%",
        to: "93%",
        note: "after fixing how the agent scheduled its tool calls",
        bar: { from: 38, to: 93 },
      },
      metrics: [
        { value: "54 pts", label: "accuracy drop when one tool is removed: proof the tests catch real problems" },
        { value: "0", label: "data leaks: the agent only sees data that existed at the time of each incident" },
        { value: "1.4 min", label: "for a full test run, with parallel runs and caching" },
      ],
      points: ["Regressions blocked on every pull request with GitHub Actions."],
      tags: ["Go", "Python", "GitHub Actions", "LLM agents"],
    },
    {
      id: "ur2phd",
      when: research.when,
      where: research.mode,
      org: "CRA UR2PhD",
      role: research.role,
      lede: `${research.title}, so real students aren't accused of cheating on a guess. ${research.status}.`,
      headline: research.metrics[0],
      meter: {
        label: "Accuracy (macro-F1) from combining 4 detectors",
        from: research.metrics[1].from ?? "",
        to: research.metrics[1].value,
      },
      metrics: [research.metrics[0], research.metrics[2], research.metrics[3]],
      points: [research.lede, ...research.method.map((m) => `${m.title}: ${m.body}`)],
      tags: [`Mentors: ${research.mentors.join(" and ")}`],
    },
  ] satisfies Job[],
};
