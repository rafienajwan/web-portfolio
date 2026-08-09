import ExperienceResponsibilities from "./ExperienceResponsibilities";
import type { Experience } from "@/data/experience";

interface ExperienceCardProps {
  exp: Experience;
  index: number;
}

export default function ExperienceCard({ exp, index }: ExperienceCardProps) {
  const experienceIndex = String(index + 1).padStart(2, "0");

  return (
    <li
      data-experience-entry={exp.id}
      data-experience-index={experienceIndex}
      className="border-b border-line py-7 first:pt-0 last:border-b-0 last:pb-0"
    >
      <article className="grid gap-4 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-6">
        <p className="font-mono text-xs font-semibold text-action">
          {experienceIndex} /
        </p>

        <div>
          <p className="text-xs font-semibold uppercase text-foreground-subtle">
            {exp.period}
          </p>
          <h3 className="mt-2 text-xl font-semibold leading-snug text-foreground sm:text-2xl">
            {exp.role}
          </h3>
          <p className="mt-1 text-sm font-medium text-foreground-secondary">
            {exp.company}
          </p>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-foreground-muted">
            {exp.description}
          </p>

          <ExperienceResponsibilities bullets={exp.bullets} />

          <p className="mt-4 text-xs leading-relaxed text-foreground-secondary">
            <span className="mr-2 font-semibold uppercase text-foreground-subtle">
              Stack
            </span>
            {exp.tags.join(", ")}
          </p>
        </div>
      </article>
    </li>
  );
}
