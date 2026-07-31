"use client";

import { motion } from "framer-motion";
import { Braces, Cloud, Lightbulb } from "lucide-react";
import SectionContainer from "./SectionContainer";

const principles = [
  {
    title: "Backend First",
    description:
      "Robust API endpoints, efficient queries, maintainable structure, and clean code principles.",
    icon: Braces,
  },
  {
    title: "Cloud-Aware",
    description:
      "Containerized deployment, infrastructure as code, and optimized cloud architectures.",
    icon: Cloud,
  },
  {
    title: "Product-Minded",
    description:
      "Understanding the business problems to implement technical solutions that scale along with user workflows.",
    icon: Lightbulb,
  },
];

export default function About() {
  return (
    <div className="bg-[#0d1117]" id="about">
      <SectionContainer>
        <div className="mb-10 max-w-3xl">
          <h2 className="mb-3 text-2xl font-bold leading-tight tracking-tight text-[#f9fafb] sm:text-[28px]">
            How I Work
          </h2>
          <p className="text-sm leading-relaxed text-[#9ca3af] sm:text-[15px]">
            I like working on the part of software that users rarely see but
            always depend on: APIs, databases, deployment flows, and system
            reliability. My recent work connects backend services, cloud
            deployment, and data flows into usable product workflows.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
          {principles.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.07 }}
                className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#161b22] p-5 transition-colors duration-300 hover:border-[rgba(167,139,250,0.2)] sm:p-6"
              >
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-[rgba(167,139,250,0.1)]">
                  <Icon className="h-[18px] w-[18px] text-[#a78bfa]" />
                </div>
                <h3 className="mb-2 text-[15px] font-semibold text-[#f9fafb]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#9ca3af]">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </SectionContainer>
    </div>
  );
}
