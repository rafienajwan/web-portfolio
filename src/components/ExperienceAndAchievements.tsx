import { ExternalLink } from "lucide-react";
import SectionContainer from "./SectionContainer";
import SectionHeading from "./SectionHeading";
import ExperienceCard from "./ExperienceCard";
import { achievements } from "@/data/achievements";
import { experiences } from "@/data/experience";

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

export default function ExperienceAndAchievements() {
  return (
    <div className="bg-surface-low" id="experience">
      <SectionContainer>
        <SectionHeading
          index="03"
          eyebrow="Background"
          title="Work, study, and applied practice."
          subtitle="Roles and credentials listed from the CV, arranged in reverse chronological order."
        />

        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.38fr)_minmax(18rem,0.62fr)] lg:gap-16">
          <div>
            <p className="mb-6 text-xs font-semibold uppercase text-foreground-subtle">
              Experience
            </p>
            <ol data-experience-timeline className="border-t border-line pt-7">
              {experiences.map((exp, index) => (
                <ExperienceCard key={exp.id} exp={exp} index={index} />
              ))}
            </ol>
          </div>

          <aside aria-labelledby="credentials-heading">
            <p className="mb-6 text-xs font-semibold uppercase text-foreground-subtle">
              Training and awards
            </p>
            <h3
              id="credentials-heading"
              className="border-t border-line pt-7 text-2xl font-semibold text-foreground"
            >
              Credentials
            </h3>

            <ul className="mt-5">
              {credentials.map((item, index) => (
                <li
                  key={item.id}
                  data-credential={item.id}
                  className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-b border-line py-5 first:pt-0"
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
          </aside>
        </div>
      </SectionContainer>
    </div>
  );
}
