export type ProjectId = "bitewise" | "floou" | "medic" | "orchestrator";

export interface Project {
  id: ProjectId;
  name: string;
  summary: string;
  tech: string[];
  built: string;
  learned: string;
  repo: string;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    id: "bitewise",
    name: "BiteWise - Health & Nutrition Companion",
    summary:
      "A Bangkit Academy 2024 Batch 2 capstone product focused on nutrition tracking, health goals, and practical user workflows.",
    tech: [
      "Node.js",
      "JavaScript",
      "Firebase",
      "Google Cloud Platform",
    ],
    built:
      "Backend and cloud-oriented flows that connect user data, nutrition tracking, and progress insights.",
    learned:
      "Turning data into a useful product requires clear API contracts and careful workflow design.",
    repo: "https://github.com/rafienajwan/BiteWise-C242-PS475",
    featured: true,
  },
  {
    id: "floou",
    name: "Floou Backend API - Plant E-Commerce Backend",
    summary: "A Laravel-based backend API for plant e-commerce workflows.",
    tech: [
      "Laravel 11",
      "PHP",
      "Laravel Sanctum",
      "MySQL",
      "RESTful API",
    ],
    built:
      "Authentication, product management, order workflows, reviews, notifications, admin operations, and image handling.",
    learned:
      "Good backend structure depends on clear relationships between authentication, business rules, database models, and API contracts.",
    repo: "https://github.com/rafienajwan/floou",
    featured: true,
  },
  {
    id: "medic",
    name: "Medic E-Commerce - Multi-Vendor Medical Marketplace",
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
    built:
      "Customer, vendor, and administrator workflows with catalog, cart, checkout, order handling, reviews, invoices, and admin analytics.",
    learned:
      "Role separation and transactional workflows make backend design more realistic and closer to production-style applications.",
    repo: "https://github.com/rafienajwan/medic-ecommerce",
    featured: true,
  },
  {
    id: "orchestrator",
    name: "Mini Orchestrator Thesis Prototype",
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
    built:
      "Controller-worker architecture with scheduling, heartbeat monitoring, service deployment, restart, and rescheduling workflows.",
    learned:
      "I tend to understand systems by rebuilding smaller versions of them. This project helped me explore scheduling, health checks, and self-healing behavior.",
    repo: "https://github.com/rafienajwan/orchestrator-thesis",
    featured: true,
  },
];
