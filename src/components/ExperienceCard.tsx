import TechPill from "./TechPill";
import ExperienceResponsibilities from "./ExperienceResponsibilities";
import type { Experience } from "@/data/experience";

interface ExperienceCardProps {
  exp: Experience;
}

export default function ExperienceCard({ exp }: ExperienceCardProps) {
  return (
    <li
      data-experience-entry={exp.id}
      className="group relative pb-10 pl-8 last:pb-0"
    >
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-[5px] top-6 w-px bg-line group-last:hidden"
      />
      <span
        aria-hidden="true"
        className="absolute left-0 top-2 h-3 w-3 rounded-full border-2 border-action bg-canvas ring-4 ring-action-soft"
      />

      <article className="border-b border-line pb-8 group-last:border-b-0 group-last:pb-0">
        <p className="text-xs font-semibold text-action">{exp.period}</p>
        <div className="mt-2 sm:flex sm:items-start sm:justify-between sm:gap-5">
          <div>
            <h3 className="text-base font-semibold leading-snug text-foreground sm:text-lg">
              {exp.role}
            </h3>
            <p className="mt-1 text-sm text-foreground-secondary">
              {exp.company}
            </p>
          </div>
        </div>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-foreground-muted">
          {exp.description}
        </p>

        <ExperienceResponsibilities bullets={exp.bullets} />

        <div className="mt-4 flex flex-wrap gap-1.5">
          {exp.tags.map((tag) => (
            <TechPill key={tag} label={tag} variant="subtle" />
          ))}
        </div>
      </article>
    </li>
  );
}
