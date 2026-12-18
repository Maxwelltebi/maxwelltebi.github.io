/**
 * The Education section's content. Every title comes from the résumé; keep them in step.
 */

export const education = {
  eyebrow: "Education",
  heading: "Where I study",
  intro: "Computer science and math, with research and hackathons on the side.",

  school: {
    when: "Class of 2029",
    where: "Salisbury, NC",
    name: "Livingstone College",
    degree: "B.S. Computer Science & Math",
    gpa: "4.0",
    /** The one result the closed card shows. */
    headline: { value: "Best of 49 teams", label: "research project, AUCC Data Science Initiative" },
    honors: [
      { title: "Best Research Project", detail: "AUCC Data Science Initiative, out of 49 teams" },
      { title: "3rd Place", detail: "Claude Builder Hackathon" },
      { title: "Finalist", detail: "codeLinc Hackathon" },
    ],
    leadership: { title: "Technical Programs Director", detail: "AWS Builder group, Livingstone College" },
    coursework: ["Data Structures & Algorithms", "Object-Oriented Programming", "Database Systems", "Software Engineering", "Discrete Math"],
  },
};
