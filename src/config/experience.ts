/**
 * The Experience section's content. Every number and title comes from the résumé; keep them in step.
 * (The CRA UR2PhD research goes in the Research section.)
 */

export const experience = {
  eyebrow: "Experience",
  heading: "Work & study",
  intro: "An internship testing AI agents in production tooling, and a degree in computer science and math.",

  job: {
    when: "May – Jul 2025",
    where: "Remote",
    company: "Chronosphere",
    role: "Software Engineer Intern",
    lede: "I built the testing system for Chronosphere's AI agent. Three teams required every change to the agent to pass it before merging.",
    /** The headline result, drawn as a before → after bar. */
    meter: { label: "Root-cause accuracy", from: 38, to: 93, note: "after fixing how the agent scheduled its tool calls" },
    metrics: [
      { value: "54 pts", label: "accuracy drop when one tool is removed: proof the tests catch real problems" },
      { value: "0", label: "data leaks: the agent only sees data that existed at the time of each incident" },
      { value: "1.4 min", label: "for a full test run, with parallel runs and caching" },
    ],
    points: ["Regressions blocked on every pull request with GitHub Actions."],
    stack: ["Go", "Python", "GitHub Actions", "LLM agents"],
  },

  school: {
    when: "Class of 2029",
    where: "Salisbury, NC",
    name: "Livingstone College",
    degree: "B.S. Computer Science & Math",
    gpa: "4.0",
    honors: [
      { title: "Best Research Project", detail: "AUCC Data Science Initiative, out of 49 teams" },
      { title: "3rd Place", detail: "Claude Builder Hackathon" },
      { title: "Finalist", detail: "codeLinc Hackathon" },
    ],
    leadership: { title: "Technical Programs Director", detail: "AWS Builder group, Livingstone College" },
    coursework: ["Data Structures & Algorithms", "Object-Oriented Programming", "Database Systems", "Software Engineering", "Discrete Math"],
  },
};
