export interface Achievement {
  id: string;
  title: string;
  period: string;
  description: string;
  href?: string;
}

export const achievements: Achievement[] = [
  {
    id: "google-cloud-badges",
    title: "Google Cloud Skills Boost Badges",
    period: "September 2024 - March 2025",
    description: "Completed hands-on Google Cloud learning paths and badges.",
    href: "https://www.cloudskillsboost.google/public_profiles/2686f6bd-874d-4263-8664-e3ef03729b83",
  },
  {
    id: "idcamp-backend",
    title: "IDCamp Back-End Developer Intermediate and Expert Class Awardee",
    period: "January 2025 - June 2025",
    description:
      "Awarded access to the Intermediate and Expert Back-End Developer classes.",
  },
  {
    id: "idcamp-data",
    title: "IDCamp Data Scientist Intermediate and Expert Class Awardee",
    period: "January 2026 - June 2026",
    description:
      "Awarded access to the Intermediate and Expert Data Scientist classes.",
  },
];
