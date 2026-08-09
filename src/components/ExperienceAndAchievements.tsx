import { Cloud, Code2, Database, ExternalLink } from "lucide-react";
import SectionContainer from "./SectionContainer";
import ExperienceCard from "./ExperienceCard";
import { achievements } from "@/data/achievements";
import { experiences } from "@/data/experience";

const credentialIds = [
  "google-cloud-badges",
  "idcamp-backend",
  "idcamp-data",
] as const;

const iconByAchievementId = {
  "google-cloud-badges": Cloud,
  "idcamp-backend": Code2,
  "idcamp-data": Database,
} satisfies Record<(typeof credentialIds)[number], typeof Cloud>;

const credentials = credentialIds.map((id) => {
  const achievement = achievements.find((item) => item.id === id);

  if (!achievement) {
    throw new Error(`Missing featured achievement data for "${id}".`);
  }

  return {
    ...achievement,
    icon: iconByAchievementId[id],
  };
});

export default function ExperienceAndAchievements() {
  return (
    <div className="bg-canvas" id="experience">
      <SectionContainer>
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.5fr_0.72fr] lg:gap-16">
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase text-action">
              Professional background
            </p>
            <h2 className="text-2xl font-semibold text-foreground sm:text-[28px]">
              Experience
            </h2>

            <ol data-experience-timeline className="mt-9">
              {experiences.map((exp) => (
                <ExperienceCard key={exp.id} exp={exp} />
              ))}
            </ol>
          </div>

          <aside aria-labelledby="credentials-heading">
            <p className="mb-3 text-[11px] font-semibold uppercase text-project-cyan">
              Training and awards
            </p>
            <h2
              id="credentials-heading"
              className="text-xl font-semibold text-foreground"
            >
              Credentials
            </h2>

            <ul className="mt-6 border-t border-line">
              {credentials.map((item) => {
                const Icon = item.icon;

                return (
                  <li
                    key={item.id}
                    data-credential={item.id}
                    className="flex gap-3 border-b border-line py-4"
                  >
                    <Icon
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-project-cyan"
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[11px] font-medium text-project-cyan">
                        {item.period}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-foreground-muted">
                        {item.description}
                      </p>
                      {item.href && (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex min-h-8 items-center gap-1.5 text-xs font-semibold text-foreground-secondary transition-colors duration-150 hover:text-project-cyan"
                        >
                          View public profile
                          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </SectionContainer>
    </div>
  );
}
