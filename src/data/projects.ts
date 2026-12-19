export type ProjectId = "medic" | "orchestrator" | "bitewise" | "floou";
export type ProjectCategory = "Fullstack" | "Infrastructure" | "APIs & Cloud";

export interface Project {
  id: ProjectId;
  name: string;
  kind: string;
  category: ProjectCategory;
  summary: string;
  tech: string[];
  scope: string;
  repo: string;
  featured?: boolean;
}

export interface OutlineNode {
  role: string;
  tech: string;
}

export interface ProjectOutline {
  nodes: [OutlineNode, OutlineNode, OutlineNode];
  modules: string[];
  note?: string;
}

// Each outline restates facts from the project's tech list and scope; nothing here is invented.
export const projectOutlines: Record<ProjectId, ProjectOutline> = {
  medic: {
    nodes: [
      { role: "UI", tech: "Inertia.js, Vue.js" },
      { role: "App", tech: "Laravel 12, Jetstream" },
      { role: "Data", tech: "PostgreSQL" },
    ],
    modules: ["Customer", "Vendor", "Admin", "Checkout", "Invoices", "Analytics"],
  },
  orchestrator: {
    nodes: [
      { role: "Controller", tech: "FastAPI" },
      { role: "Workers", tech: "Docker SDK" },
      { role: "Services", tech: "Containers" },
    ],
    modules: ["Scheduling", "Heartbeats", "Deploy", "Restart", "Reschedule"],
    note: "Also uses Redis, Nginx, and Docker Compose",
  },
  bitewise: {
    nodes: [
      { role: "Client", tech: "Capstone app" },
      { role: "API", tech: "Node.js" },
      { role: "Data", tech: "Firebase" },
    ],
    modules: ["User data", "Nutrition tracking", "Progress reporting"],
    note: "Deployed on Google Cloud Platform",
  },
  floou: {
    nodes: [
      { role: "Client", tech: "API consumers" },
      { role: "API", tech: "Laravel 11, Sanctum" },
      { role: "Data", tech: "MySQL" },
    ],
    modules: ["Auth", "Products", "Orders", "Reviews", "Notifications", "Admin", "Images"],
  },
};

export const projects: Project[] = [
  {
    id: "medic",
    name: "Medic E-Commerce - Multi-Vendor Medical Marketplace",
    kind: "Marketplace system",
    category: "Fullstack",
    summary:
      "A multi-role marketplace platform for medical equipment and healthcare products.",
    tech: [
      "Laravel 12",
      "Inertia.js",
      "Vue.js",
      "PostgreSQL",
      "Jetstream",
      "Sanctum",
    ],
    scope:
      "Customer, vendor, and administrator workflows with catalog, cart, checkout, order handling, reviews, invoices, and admin analytics.",
    repo: "https://github.com/rafienajwan/medic-ecommerce",
    featured: true,
  },
  {
    id: "orchestrator",
    name: "Mini Orchestrator Thesis Prototype",
    kind: "Thesis prototype",
    category: "Infrastructure",
    summary:
      "A lightweight Docker orchestration prototype for real-time services.",
    tech: [
      "Python 3.12",
      "FastAPI",
      "Docker SDK",
      "Redis",
      "Docker Compose",
      "Nginx",
    ],
    scope:
      "Controller-worker architecture with scheduling, heartbeat monitoring, service deployment, restart, and rescheduling workflows.",
    repo: "https://github.com/rafienajwan/orchestrator-thesis",
    featured: true,
  },
  {
    id: "bitewise",
    name: "BiteWise - Health & Nutrition Companion",
    kind: "Bangkit capstone",
    category: "APIs & Cloud",
    summary:
      "A Bangkit Academy 2024 Batch 2 capstone product focused on nutrition tracking, health goals, and practical user workflows.",
    tech: [
      "Node.js",
      "JavaScript",
      "Firebase",
      "Google Cloud Platform",
    ],
    scope:
      "Backend and cloud integration for user data, nutrition tracking, and progress reporting.",
    repo: "https://github.com/rafienajwan/BiteWise-C242-PS475",
    featured: true,
  },
  {
    id: "floou",
    name: "Floou Backend API - Plant E-Commerce Backend",
    kind: "Laravel API",
    category: "APIs & Cloud",
    summary: "A Laravel-based backend API for plant e-commerce workflows.",
    tech: [
      "Laravel 11",
      "PHP",
      "Laravel Sanctum",
      "MySQL",
      "RESTful API",
    ],
    scope:
      "Authentication, product management, order workflows, reviews, notifications, admin operations, and image handling.",
    repo: "https://github.com/rafienajwan/floou",
    featured: true,
  },
];
