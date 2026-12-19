import Reveal from "./Reveal";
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
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative w-full py-10 sm:py-14"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        <Reveal>
          <div className="liquid-glass rounded-3xl p-6 sm:p-11">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <h2
                id="experience-heading"
                className="font-display text-[28px] font-bold leading-tight tracking-[-0.015em] text-foreground sm:text-4xl"
              >
                Work experience
              </h2>
              <p className="max-w-[46ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                Shipping production APIs, relational data models, and cloud integrations across
                product teams.
              </p>
            </div>

            <ol data-experience-timeline className="mt-8">
              {experiences.map((exp) => (
                <ExperienceCard key={exp.id} exp={exp} />
              ))}
            </ol>

            <div className="mt-8">
              <ul className="divide-y divide-line">
                {credentials.map((item) => (
                  <li
                    key={item.id}
                    data-credential={item.id}
                    className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center sm:gap-6"
                  >
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-foreground sm:text-base">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-[13px] text-foreground-muted sm:text-sm">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-4 text-[13px] sm:text-sm">
                      <span className="text-foreground-muted">{item.period}</span>
                      {item.href && (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-accent transition-opacity duration-150 hover:opacity-75"
                        >
                          Public profile
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
