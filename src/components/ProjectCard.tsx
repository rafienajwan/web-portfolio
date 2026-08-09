import { ArrowUpRight } from "lucide-react";
import type { Project, ProjectId } from "@/data/projects";
import ProjectPreview from "./ProjectPreview";

interface ProjectCardProps {
  project: Project;
}

const projectTags: Record<ProjectId, string> = {
  bitewise: "Bangkit capstone",
  floou: "Laravel REST API",
  medic: "Multi-vendor marketplace",
  orchestrator: "Thesis prototype",
};

export default function ProjectCard({ project }: ProjectCardProps) {
  const displayName = project.name.split(/\s(?:-|--|\u2014)\s/)[0];

  return (
    <article
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-card border border-line bg-surface transition-colors duration-200 hover:border-action-border"
      data-project-card={project.id}
    >
      <div className="w-full border-b border-line">
        <ProjectPreview projectId={project.id} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <h3 className="min-w-0 text-lg font-semibold leading-tight text-foreground transition-colors duration-200 group-hover:text-action-hover">
            {displayName}
          </h3>
          <span className="max-w-[52%] shrink-0 rounded-control border border-action-border bg-action-soft px-2 py-1 text-right text-[11px] font-medium leading-4 text-action [overflow-wrap:anywhere]">
            {projectTags[project.id]}
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
          {project.summary}
        </p>

        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${displayName} technologies`}>
          {project.tech.slice(0, 4).map((technology) => (
            <li
              key={technology}
              className="rounded-control border border-line bg-surface-raised px-2 py-1 text-[11px] text-foreground-secondary"
            >
              {technology}
            </li>
          ))}
        </ul>

        <div className="mt-5 hidden gap-5 border-t border-line pt-4 md:grid md:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs font-semibold text-foreground-secondary">
              What I built
            </p>
            <p className="text-xs leading-relaxed text-foreground-muted">
              {project.built}
            </p>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-foreground-secondary">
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
          className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-control text-xs font-semibold text-foreground-secondary transition-colors duration-200 hover:text-action focus-visible:text-action"
        >
          View source repository
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}
