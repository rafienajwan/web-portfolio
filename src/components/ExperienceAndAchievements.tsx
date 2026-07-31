"use client";

import { motion } from "framer-motion";
import { GraduationCap, Code2, FolderGit2 } from "lucide-react";
import SectionContainer from "./SectionContainer";
import ExperienceCard from "./ExperienceCard";
import { experiences } from "@/data/experience";

const achievementsList = [
  {
    title: "Bangkit Academy Graduate",
    desc: "Completed the Bangkit Academy 2024 Batch 2 Cloud Computing learning path.",
    icon: GraduationCap,
  },
  {
    title: "Capstone Contributor",
    desc: "Contributed to BiteWise, a health and nutrition product involving backend, cloud, and cross-platform collaboration.",
    icon: Code2,
  },
  {
    title: "Public Portfolio Builder",
    desc: "Built public repositories covering Laravel, Node.js, FastAPI, Docker, and database systems.",
    icon: FolderGit2,
  },
];

export default function ExperienceAndAchievements() {
  return (
    <div className="bg-[#0d1117]" id="experience">
      <SectionContainer>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.5fr_0.8fr] lg:gap-14">
          {/* Experience column */}
          <div>
            <h2 className="mb-8 text-2xl font-bold tracking-tight text-[#f9fafb] sm:text-[28px]">
              Experience
            </h2>

            <div className="space-y-0">
              {experiences.map((exp, i) => (
                <ExperienceCard key={exp.id} exp={exp} index={i} />
              ))}
            </div>
          </div>

          {/* Achievements column */}
          <div>
            <h2 className="mb-8 text-2xl font-bold tracking-tight text-[#f9fafb] sm:text-[28px]">
              Achievements
            </h2>

            <div className="space-y-3 rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#161b22] p-5">
              {achievementsList.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: i * 0.08 }}
                    className="flex items-start gap-4 rounded-lg p-2"
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgba(167,139,250,0.1)]">
                      <Icon className="h-4 w-4 text-[#a78bfa]" />
                    </div>
                    <div>
                      <h3 className="mb-1 text-sm font-semibold text-[#f9fafb]">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#9ca3af]">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
