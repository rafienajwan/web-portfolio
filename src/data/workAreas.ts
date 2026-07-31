export interface WorkArea {
  id: string;
  title: string;
  tags: string[];
}

export const workAreas: WorkArea[] = [
  {
    id: "backend",
    title: "Backend Engineering",
    tags: ["Node.js", "Express.js", "Laravel", "FastAPI", "Go / Gin"],
  },
  {
    id: "database",
    title: "Database & Data Flow",
    tags: ["MySQL", "PostgreSQL", "MongoDB", "Redis", "Data Modeling"],
  },
  {
    id: "cloud",
    title: "Cloud & Deployment",
    tags: [
      "Google Cloud Platform",
      "Docker",
      "Nginx",
      "GitHub Actions",
      "API Deployment",
    ],
  },
  {
    id: "integration",
    title: "Systems & Integration",
    tags: [
      "Service Integration",
      "API Workflows",
      "Data Analysis",
      "Product Experimentation",
      "System Observability",
    ],
  },
];
