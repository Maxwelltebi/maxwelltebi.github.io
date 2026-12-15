/**
 * The Research section's content. Every number comes from the résumé; keep them in step.
 * The paper isn't out yet: when it is, set `paper` to its link and the status line will change to it.
 */

export const research = {
  eyebrow: "Research",
  heading: "When to say “I don’t know”",
  intro: "Machine learning research on AI-text detection, where a wrong guess can get a real student accused of cheating.",

  program: "CRA UR2PhD Program",
  role: "Undergraduate Machine Learning Researcher",
  when: "Sep – Dec 2026",
  mode: "Hybrid",
  mentors: ["Dr. Obafemi Balogun", "Dr. Kamlesh Kumar Dubey"],
  status: "Paper in preparation",
  paper: null as null | { href: string; label: string },

  title: "An AI-text detector that can answer “Undetermined”",
  lede: "I led a 3-person team. Most detectors must answer “AI” or “human”, so when they are unsure they guess, and some of those guesses accuse real writers. Ours can say “Undetermined” instead.",

  /** The figure: human-written texts wrongly flagged as AI, before and after. */
  figure: {
    caption: "Human writers wrongly flagged as AI",
    total: 500,
    before: { rate: "11%", label: "Forced to guess" },
    after: { rate: "1.2%", label: "Can say “Undetermined”" },
    note: "Each dot is one human-written text, out of 500, at the rates we measured.",
  },

  metrics: [
    { value: "−89%", label: "false accusations of human writers" },
    { value: "0.96", from: "0.91", label: "accuracy (macro-F1) from combining 4 detectors" },
    { value: "8%", label: "of texts answered “Undetermined”: it rarely needs to" },
    { value: "0.97", label: "AUROC on LLMs the model never saw in training" },
  ],

  method: [
    { title: "Four opinions", body: "Four detectors score every text." },
    {
      title: "Agree, or abstain",
      body: "Their scores are combined. If they disagree, or the evidence is weak, the answer is “Undetermined”.",
    },
    {
      title: "Ready for new models",
      body: "A ModernBERT model fine-tuned on 80K human and AI texts from 6 LLMs still works on LLMs it never saw.",
    },
  ],
};
