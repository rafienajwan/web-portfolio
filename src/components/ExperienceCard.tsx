import type { Experience } from "@/data/experience";

interface ExperienceCardProps {
  exp: Experience;
}

export default function ExperienceCard({ exp }: ExperienceCardProps) {
  return (
    <li
      data-experience-entry={exp.id}
      className="border-b border-line py-6 first:border-t"
    >
      <article className="grid gap-3 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] lg:gap-10">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-foreground sm:text-base">
            {exp.company}
          </h3>
          <p className="mt-1 text-[13px] text-foreground-muted sm:text-sm">
            {exp.period}
          </p>
        </div>

        <div className="min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-[15px] font-semibold text-accent sm:text-base">
              {exp.role}
            </p>
            <p className="text-[13px] font-medium text-foreground-muted sm:text-sm">
              {exp.tags.join(" · ")}
            </p>
          </div>

          <p className="max-w-[65ch] text-[15px] leading-relaxed text-foreground sm:text-base">
            {exp.description}
          </p>

          {exp.bullets.length > 0 && (
            <ul className="space-y-1.5 pt-1 text-[15px] leading-relaxed text-foreground-muted sm:text-base">
              {exp.bullets.map((bullet) => (
                <li key={bullet} className="max-w-[65ch]">
                  · {bullet}
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>
    </li>
  );
}
