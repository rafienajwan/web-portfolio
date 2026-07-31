import { Code2, FolderGit2, GraduationCap } from "lucide-react";
import SectionContainer from "./SectionContainer";
import ExperienceCard from "./ExperienceCard";
import { achievements } from "@/data/achievements";
import { experiences } from "@/data/experience";

const featuredAchievementIds = ["bangkit-grad", "capstone", "portfolio"] as const;

const iconByAchievementId = {
  "bangkit-grad": GraduationCap,
  capstone: Code2,
  portfolio: FolderGit2,
} satisfies Record<(typeof featuredAchievementIds)[number], typeof GraduationCap>;

const featuredAchievements = featuredAchievementIds.map((id) => {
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
              Path so far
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

          <aside aria-labelledby="achievements-heading">
            <p className="mb-3 text-[11px] font-semibold uppercase text-project-cyan">
              Supporting milestones
            </p>
            <h2
              id="achievements-heading"
              className="text-xl font-semibold text-foreground"
            >
              Achievements
            </h2>

            <ul className="mt-6 border-t border-line">
              {featuredAchievements.map((item) => {
                const Icon = item.icon;

                return (
                  <li
                    key={item.id}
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
                      <p className="mt-1 text-xs leading-relaxed text-foreground-muted">
                        {item.description}
                      </p>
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
