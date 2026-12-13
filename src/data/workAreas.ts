export interface WorkArea {
  id: string;
  title: string;
  tags: string[];
}

export const workAreas: WorkArea[] = [
  {
    id: "frontend",
    title: "Frontend and web",
    tags: ["React", "Vue.js", "Inertia.js", "TypeScript"],
  },
  {
    id: "backend",
    title: "Backend and APIs",
    tags: ["NestJS", "Go", "Gin", "Laravel", "Node.js", "FastAPI"],
  },
  {
    id: "data-auth",
    title: "Data and auth",
    tags: ["MySQL", "PostgreSQL", "Redis", "Firebase", "JWT", "Sanctum"],
  },
  {
    id: "cloud-delivery",
    title: "Cloud and delivery",
    tags: ["Google Cloud Platform", "Docker", "Nginx", "GitHub Actions"],
  },
];
