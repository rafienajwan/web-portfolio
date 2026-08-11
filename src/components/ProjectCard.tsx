import { ArrowUpRight } from "lucide-react";
import type { Project, ProjectId } from "@/data/projects";
import ProjectPreview from "./ProjectPreview";

interface ProjectCardProps {
  project: Project;
  index: number;
}

const projectKinds: Record<ProjectId, string> = {
  bitewise: "Bangkit capstone",
  floou: "Laravel API",
  medic: "Marketplace system",
  orchestrator: "Thesis prototype",
};

export default function ProjectCard({ project, index }: ProjectCardProps) {
  const displayName = project.name.split(/\s(?:-|--|\u2014)\s/)[0];
  const projectIndex = String(index + 1).padStart(2, "0");

  return (
    <article
      className="group flex min-w-0 flex-col overflow-hidden rounded-card border border-line-strong bg-surface"
      data-project-card={project.id}
      data-project-index={projectIndex}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 font-mono text-[11px] uppercase sm:px-6">
        <span className="font-semibold text-action">{projectIndex} /</span>
        <span className="text-right text-foreground-subtle">
          {projectKinds[project.id]}
        </span>
      </div>

      <div className="w-full border-y border-line bg-surface-low">
        <ProjectPreview projectId={project.id} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-xl font-semibold leading-tight text-foreground transition-colors duration-200 group-hover:text-action-hover sm:text-2xl">
            {displayName}
          </h3>
          <ArrowUpRight
            className="mt-1 h-5 w-5 shrink-0 text-foreground-subtle transition-colors duration-200 group-hover:text-action"
            aria-hidden="true"
          />
        </div>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground-muted">
          {project.summary}
        </p>

        <p className="mt-4 text-xs leading-relaxed text-foreground-secondary">
          <span className="mr-2 font-semibold uppercase text-foreground-subtle">
            Stack
          </span>
          {project.tech.join(", ")}
        </p>

        <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <div data-project-detail>
            <p className="mb-2 text-[11px] font-semibold uppercase text-foreground-subtle">
              What I built
            </p>
            <p className="text-xs leading-relaxed text-foreground-muted">
              {project.built}
            </p>
          </div>
          <div data-project-detail>
            <p className="mb-2 text-[11px] font-semibold uppercase text-foreground-subtle">
              What I learned
            </p>
            <p className="text-xs leading-relaxed text-foreground-muted">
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
          className="mt-5 inline-flex min-h-9 w-fit items-center gap-2 border-b border-line-strong text-xs font-semibold text-foreground-secondary transition-colors duration-200 hover:border-action hover:text-action focus-visible:text-action"
        >
          Source repository
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
