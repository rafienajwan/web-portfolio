import type { Locale } from "@/lib/locale";

export interface WorkArea {
  id: string;
  title: string;
  titleId: string;
  tags: string[];
}

export const workAreas: WorkArea[] = [
  {
    id: "frontend",
    title: "Frontend and web",
    titleId: "Frontend & web",
    tags: [
      "Next.js",
      "React",
      "Astro",
      "Vue.js",
      "TypeScript",
      "Tailwind CSS",
      "Inertia.js",
    ],
  },
  {
    id: "backend",
    title: "Backend and APIs",
    titleId: "Backend & API",
    tags: ["NestJS", "Go", "Gin", "Laravel", "Node.js", "FastAPI", "BullMQ"],
  },
  {
    id: "data-auth",
    title: "Data and auth",
    titleId: "Data & autentikasi",
    tags: [
      "PostgreSQL",
      "MySQL",
      "Supabase",
      "Redis",
      "Drizzle ORM",
      "Firestore",
      "JWT",
      "Sanctum",
    ],
  },
  {
    id: "cloud-delivery",
    title: "Cloud and delivery",
    titleId: "Cloud & rilis",
    tags: [
      "Docker",
      "Google Cloud Platform",
      "Nginx",
      "GitHub Actions",
      "Vitest",
      "Playwright",
    ],
  },
];

export function getWorkAreaTitle(area: WorkArea, locale: Locale): string {
  return locale === "id" ? area.titleId : area.title;
}
