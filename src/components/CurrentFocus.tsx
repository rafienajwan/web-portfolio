"use client";

import { motion } from "framer-motion";

const focusRows = [
  { key: "learning", value: "[Kubernetes, System Design, Go]" },
  { key: "building", value: '"Docker orchestration thesis prototype"' },
  { key: "exploring", value: '"Distributed systems & observability"' },
  { key: "open_to_work", value: "true" },
];

export default function CurrentFocus() {
  return (
    <div className="bg-[#0d1117] py-12 sm:py-16" id="focus">
      <div className="mx-auto flex max-w-[1120px] justify-center px-5 sm:px-8 lg:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="w-full overflow-hidden rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#161b22] p-6 shadow-[0_16px_48px_rgba(0,0,0,0.2)] sm:p-10 lg:p-14"
        >
          <h2 className="mb-8 text-2xl font-bold tracking-tight text-[#f9fafb] sm:text-[28px]">
            Current Focus
          </h2>

          <div className="font-mono text-xs leading-relaxed sm:text-sm">
            <div className="mb-4 text-[#6b7280]"># system.focus.yaml</div>
            <div className="space-y-4">
              {focusRows.map((row, index) => (
                <motion.div
                  key={row.key}
                  initial={{ opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: index * 0.08 }}
                  className="grid gap-1 sm:grid-cols-[140px_1fr] sm:gap-2"
                >
                  <span className="font-semibold text-[#a78bfa]">{row.key}:</span>
                  <span className="text-[#d1d5db]">{row.value}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
