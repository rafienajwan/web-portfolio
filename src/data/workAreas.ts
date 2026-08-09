export interface WorkArea {
  id: string;
  title: string;
  tags: string[];
}

export const workAreas: WorkArea[] = [
  {
    id: "languages",
    title: "Languages & Runtimes",
    tags: ["Node.js", "Go", "PHP", "Python"],
  },
  {
    id: "frameworks",
    title: "Backend Frameworks",
    tags: ["Laravel", "Hapi", "Gin", "Express.js", "FastAPI"],
  },
  {
    id: "data-apis",
    title: "Data & APIs",
    tags: ["MySQL", "PostgreSQL", "Redis", "RESTful APIs", "JWT"],
  },
  {
    id: "cloud-delivery",
    title: "Cloud & Delivery",
    tags: ["Google Cloud Platform", "Docker", "Nginx", "GitHub Actions"],
  },
];
