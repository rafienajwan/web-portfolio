import {
  Braces,
  CloudCog,
  Code2,
  Database,
  ExternalLink,
} from "lucide-react";
import SectionContainer from "./SectionContainer";
import SectionHeading from "./SectionHeading";
import ExperienceCard from "./ExperienceCard";
import { achievements } from "@/data/achievements";
import { experiences } from "@/data/experience";
import { workAreas } from "@/data/workAreas";

const credentialIds = [
  "google-cloud-badges",
  "idcamp-backend",
  "idcamp-data",
] as const;

const credentials = credentialIds.map((id) => {
  const achievement = achievements.find((item) => item.id === id);

  if (!achievement) {
    throw new Error(`Missing featured achievement data for "${id}".`);
  }

  return achievement;
});

const stackIcons: Record<string, typeof Code2> = {
  languages: Braces,
  frameworks: Code2,
  "data-apis": Database,
  "cloud-delivery": CloudCog,
};

export default function ExperienceAndAchievements() {
  return (
    <div className="bg-canvas" id="experience">
      <SectionContainer>
        <SectionHeading
          index="01"
          eyebrow="Experience"
          title="Experience and the tools behind it."
          subtitle="CV-backed roles, practical backend technologies, and credentials arranged for quick scanning."
        />

        <div className="grid gap-14 lg:grid-cols-[minmax(18rem,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
          <aside aria-labelledby="toolkit-heading">
            <h3
              id="toolkit-heading"
              className="border-b border-line pb-5 text-xl font-semibold text-foreground"
            >
              Technical Toolkit
            </h3>

            <ul data-stack-region className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-1">
              {workAreas.map((area) => {
                const Icon = stackIcons[area.id];

                return (
                  <li
                    key={area.id}
                    data-stack-group
                    className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-line py-5"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-project-cyan">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">
                        {area.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-foreground-muted">
                        {area.tags.join(", ")}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>

          <div>
            <h3 className="border-b border-line pb-5 text-xl font-semibold text-foreground">
              Experience
            </h3>
            <ol data-experience-timeline className="pt-7">
              {experiences.map((exp, index) => (
                <ExperienceCard key={exp.id} exp={exp} index={index} />
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-16 border-t border-line pt-10 lg:mt-20">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase text-project-cyan">
                Training and awards
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-foreground">
                Credentials
              </h3>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-foreground-muted sm:justify-self-end">
              Public cloud learning and awarded technical programs listed in
              the CV.
            </p>
          </div>

          <ul className="mt-7 grid border-t border-line md:grid-cols-3">
            {credentials.map((item, index) => (
              <li
                key={item.id}
                data-credential={item.id}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-b border-line py-5 md:border-b-0 md:border-r md:px-5 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
              >
                <span className="font-mono text-[11px] text-project-cyan">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h4 className="text-sm font-semibold leading-snug text-foreground">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-[11px] font-medium text-project-cyan">
                    {item.period}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-foreground-muted">
                    {item.description}
                  </p>
                  {item.href && (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-8 items-center gap-1.5 border-b border-line-strong text-xs font-semibold text-foreground-secondary transition-colors duration-150 hover:border-project-cyan hover:text-project-cyan"
                    >
                      Public profile
                      <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </SectionContainer>
    </div>
  );
}
