"use client";

import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./icons/LinkedinIcon";

export default function Contact() {
  return (
    <div className="bg-[#0d1117] pb-16 pt-12 sm:pb-20 sm:pt-16" id="contact">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8 lg:px-6">
        <div className="mx-auto max-w-xl text-center">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="mb-3 text-2xl font-bold tracking-tight text-[#f9fafb] sm:text-3xl"
          >
            Let&apos;s Connect
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-[#9ca3af]"
          >
            Open to backend engineering roles, collaboration, or just talking
            about APIs and system design.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.16 }}
            className="flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <a
              href="mailto:rafienajwan@gmail.com"
              id="contact-email"
              className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#a78bfa] px-6 py-3 text-sm font-semibold text-[#0d1117] transition-all duration-200 hover:bg-[#c4b5fd] active:scale-[0.97] sm:w-auto"
            >
              <Mail className="h-4 w-4" />
              Email Me
            </a>
            <a
              href="https://linkedin.com/in/rafieanjasmara"
              target="_blank"
              rel="noopener noreferrer"
              id="contact-linkedin"
              className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-[rgba(255,255,255,0.06)] bg-[#161b22] px-6 py-3 text-sm text-[#d1d5db] transition-all duration-200 hover:border-[rgba(167,139,250,0.18)] hover:text-[#f9fafb] sm:w-auto"
            >
              <LinkedinIcon className="h-4 w-4" />
              LinkedIn
            </a>
            <a
              href="https://github.com/rafienajwan"
              target="_blank"
              rel="noopener noreferrer"
              id="contact-github"
              className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-[rgba(255,255,255,0.06)] bg-[#161b22] px-6 py-3 text-sm text-[#d1d5db] transition-all duration-200 hover:border-[rgba(167,139,250,0.18)] hover:text-[#f9fafb] sm:w-auto"
            >
              <GithubIcon className="h-4 w-4" />
              GitHub
            </a>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
