export interface Achievement {
  id: string;
  title: string;
  description: string;
}

export const achievements: Achievement[] = [
  {
    id: "bangkit-grad",
    title: "Bangkit Academy Cloud Computing Graduate",
    description:
      "Completed the Bangkit Academy 2024 Batch 2 Cloud Computing learning path.",
  },
  {
    id: "capstone",
    title: "Product-Based Capstone Contributor",
    description:
      "Contributed to BiteWise, a health and nutrition product involving backend, cloud, and cross-platform collaboration.",
  },
  {
    id: "portfolio",
    title: "Backend-Focused Public Portfolio",
    description:
      "Built public repositories covering Laravel, Node.js, FastAPI, Docker, and database systems.",
  },
  {
    id: "orchestrator",
    title: "Docker Orchestration Thesis Prototype",
    description:
      "Developed a lightweight orchestration prototype to explore scheduling, health checks, and self-healing workflows.",
  },
  {
    id: "learning",
    title: "Continuous Technical Learning",
    description:
      "Completed structured learning tracks across backend development, data, cloud, database, and networking foundations.",
  },
];
