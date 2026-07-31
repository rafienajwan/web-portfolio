"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Project } from "@/data/projects";

interface ProjectCardProps {
  project: Project;
  index?: number;
}

const projectTags: Record<string, string> = {
  bitewise: "Bangkit Capstone",
  floou: "Laravel API",
  medic: "PostgreSQL + Vue",
  orchestrator: "Docker SDK",
};

const visualTone: Record<string, { glow: string; accent: string; label: string }> = {
  bitewise: {
    glow: "from-[#7c3aed]/30 via-[#312e81]/25 to-[#0d1117]",
    accent: "#a78bfa",
    label: "Nutrition API",
  },
  floou: {
    glow: "from-[#2563eb]/25 via-[#5b21b6]/25 to-[#0d1117]",
    accent: "#818cf8",
    label: "Order Flow",
  },
  medic: {
    glow: "from-[#14b8a6]/20 via-[#7c3aed]/25 to-[#0d1117]",
    accent: "#5eead4",
    label: "Marketplace",
  },
  orchestrator: {
    glow: "from-[#38bdf8]/20 via-[#7c3aed]/25 to-[#0d1117]",
    accent: "#38bdf8",
    label: "Docker Mesh",
  },
};

function ProjectVisual({ project }: { project: Project }) {
  const tone = visualTone[project.id] ?? visualTone.bitewise;

  return (
    <div className={`relative h-full w-full overflow-hidden bg-gradient-to-br ${tone.glow}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.08),transparent_22%)]" />
      <svg
        className="absolute inset-0 h-full w-full opacity-70"
        viewBox="0 0 480 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M54 154C111 83 173 86 239 121C313 160 360 72 430 86"
          stroke={tone.accent}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M78 68H184M300 64H410M58 176H188M288 166H426"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
          strokeLinecap="round"
        />
        {[96, 184, 250, 336, 398].map((x, i) => (
          <circle
            key={x}
            cx={x}
            cy={i % 2 === 0 ? 118 : 88}
            r="10"
            fill="#0d1117"
            stroke={tone.accent}
            strokeWidth="1.2"
          />
        ))}
        <rect
          x="176"
          y="82"
          width="128"
          height="58"
          rx="8"
          fill="rgba(13,17,23,0.85)"
          stroke="rgba(255,255,255,0.1)"
        />
        <path
          d="M196 104H268M196 120H244"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute bottom-3 left-3 rounded-md border border-[rgba(255,255,255,0.08)] bg-[#0d1117]/75 px-2.5 py-1 font-mono text-[10px] font-medium text-[#d1d5db] backdrop-blur-sm">
        {tone.label}
      </div>
    </div>
  );
}

export default function ProjectCard({ project, index = 0 }: ProjectCardProps) {
  const displayName = project.name.split(/\s(?:-|--|\u2014)\s/)[0];

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: "easeOut" }}
      whileHover={{ y: -2 }}
      className="group flex flex-col overflow-hidden rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#161b22] transition-all duration-300 hover:border-[rgba(167,139,250,0.2)] hover:shadow-[0_16px_48px_rgba(0,0,0,0.2)]"
    >
      <div className="relative h-48 w-full overflow-hidden border-b border-[rgba(255,255,255,0.04)] bg-[#0d1117] sm:h-52">
        <ProjectVisual project={project} />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold leading-tight text-[#f9fafb] transition-colors duration-200 group-hover:text-[#c4b5fd] sm:text-lg">
            {displayName}
          </h3>
          <span className="shrink-0 rounded-md border border-[rgba(167,139,250,0.15)] bg-[rgba(167,139,250,0.08)] px-2 py-0.5 text-[10px] font-medium text-[#a78bfa]">
            {projectTags[project.id] || "Project"}
          </span>
        </div>

        <p className="mb-4 text-sm leading-relaxed text-[#9ca3af] md:hidden">
          {project.summary}
        </p>

        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#d1d5db]">
              What I built
            </p>
            <p className="text-xs leading-relaxed text-[#9ca3af]">
              {project.built}
            </p>
          </div>
          <div>
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#d1d5db]">
              What I learned
            </p>
            <p className="text-xs leading-relaxed text-[#9ca3af]">
              {project.learned}
            </p>
          </div>
        </div>

        <a
          href={project.repo}
          target="_blank"
          rel="noopener noreferrer"
          id={`project-repo-${project.id}`}
          aria-label={`View ${project.name} on GitHub`}
          className="mt-auto inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#d1d5db] transition-colors duration-200 hover:text-[#a78bfa]"
        >
          View Source
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </motion.article>
  );
}
