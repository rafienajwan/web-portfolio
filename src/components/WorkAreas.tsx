"use client";

import { motion } from "framer-motion";
import SectionContainer from "./SectionContainer";
import TechPill from "./TechPill";
import { workAreas } from "@/data/workAreas";

export default function WorkAreas() {
  return (
    <div className="bg-[#0d1117]" id="work">
      <SectionContainer className="py-14 lg:py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-[#f9fafb] sm:text-[28px]">
            Technical Ecosystem
          </h2>
          <span className="hidden font-mono text-[11px] text-[#6b7280] sm:inline">
            grep -r &quot;tech&quot; ./stack
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {workAreas.map((area, i) => (
            <motion.div
              key={area.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: i * 0.07, ease: "easeOut" }}
              className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#161b22] p-5 transition-all duration-300 hover:border-[rgba(167,139,250,0.18)]"
            >
              <h3 className="mb-4 text-sm font-semibold text-[#f9fafb]">
                {area.title}
              </h3>

              <div className="flex flex-wrap gap-2">
                {area.tags.map((tag) => (
                  <TechPill key={tag} label={tag} variant="subtle" />
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </SectionContainer>
    </div>
  );
}
