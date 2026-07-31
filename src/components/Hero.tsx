"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { GithubIcon } from "./icons/LinkedinIcon";
import Button from "./Button";

export default function Hero() {
  return (
    <section
      className="flex min-h-[680px] w-full items-center pb-12 pt-20 sm:min-h-screen sm:pb-16"
      aria-label="Hero section"
      id="hero"
    >
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8 lg:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
          {/* Left — Text */}
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[rgba(167,139,250,0.2)] bg-[rgba(167,139,250,0.08)] px-3 py-1"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-[11px] font-medium text-[#d1d5db]">
                Open for opportunities
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="mb-5 text-4xl font-bold leading-[1.08] tracking-tight text-[#f9fafb] sm:text-5xl lg:text-[56px]"
            >
              Hi, I&apos;m <span className="text-[#a78bfa]">Jasss.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.26 }}
              className="mb-8 max-w-[520px] text-[15px] leading-relaxed text-[#9ca3af]"
            >
              Backend-focused developer building reliable APIs and cloud
              infrastructure to turn product ideas into working software.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.42 }}
              className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
            >
              <Button href="#projects" variant="primary" className="w-full sm:w-auto">
                View My Work
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                href="https://github.com/rafienajwan"
                variant="secondary"
                external
                className="w-full sm:w-auto"
              >
                <GithubIcon className="h-4 w-4" />
                GitHub
              </Button>
            </motion.div>
          </div>

          {/* Right — Terminal card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="hidden w-full lg:block lg:justify-self-end lg:max-w-[400px]"
            aria-hidden="true"
          >
            <div className="overflow-hidden rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#161b22] shadow-[0_16px_48px_rgba(0,0,0,0.25)]">
              {/* Terminal titlebar */}
              <div className="flex items-center gap-1.5 border-b border-[rgba(255,255,255,0.04)] px-4 py-3">
                <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>

              {/* Terminal content */}
              <div className="px-5 pb-5 pt-4 font-mono text-[13px] leading-relaxed">
                <div className="text-[#a78bfa]">const profile = {"{"}</div>
                <div className="space-y-1 pl-4">
                  <div>
                    <span className="text-[#d1d5db]">name:</span>{" "}
                    <span className="text-[#7ee787]">&quot;Rafie Najwan Anjasmara&quot;</span>,
                  </div>
                  <div>
                    <span className="text-[#d1d5db]">role:</span>{" "}
                    <span className="text-[#7ee787]">&quot;Backend & Systems&quot;</span>,
                  </div>
                  <div>
                    <span className="text-[#d1d5db]">stack:</span>{" "}
                    <span className="text-[#7ee787]">[&quot;Node.js&quot;, &quot;Laravel&quot;, &quot;Docker&quot;]</span>,
                  </div>
                  <div>
                    <span className="text-[#d1d5db]">status:</span>{" "}
                    <span className="text-[#7ee787]">&quot;Building...&quot;</span>
                  </div>
                </div>
                <div className="text-[#a78bfa]">{"}"}</div>
                <div className="mt-4 flex items-center gap-2 text-[#9ca3af]">
                  <GithubIcon className="h-3.5 w-3.5" />
                  <span className="text-xs">github.com/rafienajwan</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
