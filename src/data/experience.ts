export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
  bullets: string[];
  tags: string[];
  type: "internship" | "program" | "independent";
}

export const experiences: Experience[] = [
  {
    id: "flyhigh",
    role: "Back-End Developer Intern",
    company: "FlyHigh Sinergi IDN",
    period: "2025",
    description:
      "Worked on backend development in a company project environment, focusing on server-side feature implementation and product-oriented engineering practices.",
    bullets: [
      "Developed backend features using Laravel and PHP-based workflows.",
      "Translated product requirements into maintainable server-side logic.",
      "Collaborated with team members on external project delivery.",
      "Built habits around debugging, code review, and structured implementation.",
    ],
    tags: ["Laravel", "PHP", "Backend Development"],
    type: "internship",
  },
  {
    id: "bangkit",
    role: "Cloud Computing Graduate",
    company: "Bangkit Academy 2024 Batch 2",
    period: "2024",
    description:
      "Completed the Cloud Computing learning path and contributed to a product-based capstone project involving backend services, cloud architecture, and cross-platform integration.",
    bullets: [
      "Built RESTful API flows for a health and nutrition product case study.",
      "Worked with cloud deployment concepts using Google Cloud Platform.",
      "Collaborated across Cloud Computing, data, and Mobile Development roles.",
      "Integrated service outputs into application-level workflows.",
    ],
    tags: ["Google Cloud", "REST API", "Cloud Architecture", "Product Integration"],
    type: "program",
  },
  {
    id: "independent",
    role: "Independent Backend & Systems Projects",
    company: "Academic and Portfolio Work",
    period: "2022 - Present",
    description:
      "Built backend and systems-oriented projects to strengthen API design, database modeling, cloud deployment, and reliability-focused engineering.",
    bullets: [
      "Designed backend APIs for e-commerce, healthcare, and discussion-style applications.",
      "Built Docker-based orchestration concepts for academic experimentation.",
      "Practiced clean architecture, service separation, and structured documentation.",
      "Explored reliability, observability, and reproducibility in software systems.",
    ],
    tags: ["REST API", "Docker", "FastAPI", "Database Design", "System Reliability"],
    type: "independent",
  },
];
