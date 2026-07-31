"use client";

import { motion } from "framer-motion";
import TechPill from "./TechPill";
import { Experience } from "@/data/experience";

interface ExperienceCardProps {
  exp: Experience;
  index?: number;
}

export default function ExperienceCard({
  exp,
  index = 0,
}: ExperienceCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
      className="relative flex gap-5"
    >
      {/* Timeline indicator */}
      <div className="flex flex-col items-center pt-2">
        <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#a78bfa] ring-4 ring-[rgba(167,139,250,0.1)]" />
        <div className="mt-2 w-px flex-1 bg-[rgba(255,255,255,0.06)]" />
      </div>

      {/* Card */}
      <div className="flex-1 pb-6">
        <div className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#161b22] p-5 transition-colors duration-300 hover:border-[rgba(167,139,250,0.18)] sm:p-6">
          <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="mb-1 text-[11px] font-semibold text-[#9ca3af]">
                {exp.period}
              </p>
              <h3 className="text-base font-semibold leading-snug text-[#f9fafb] sm:text-lg">
                {exp.role}
              </h3>
              <p className="text-sm text-[#a78bfa]">
                {exp.company}
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-2">
            {exp.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2 text-sm text-[#9ca3af]">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#9ca3af]" />
                <span className="leading-relaxed">{bullet}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {exp.tags.map((tag) => (
              <TechPill key={tag} label={tag} variant="subtle" />
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
