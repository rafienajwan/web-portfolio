"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import GlassSpotlight from "./GlassSpotlight";
import Magnetic from "./Magnetic";
import Reveal from "./Reveal";
import SectionMascot from "./SectionMascot";
import { CV_URL, GITHUB_URL, INSTAGRAM_URL, LINKEDIN_URL } from "@/data/links";
import { uiCopy } from "@/data/translations";
import { useLocale } from "@/lib/locale";

const EMAIL = "rafie.anjasmara@gmail.com";

/** The icon set of the site has no brand marks, so this one is drawn here. */
function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className="h-[18px] w-[18px] shrink-0"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17 7h.01" />
    </svg>
  );
}

export default function Contact() {
  const locale = useLocale();
  const copy = uiCopy[locale].contact;
  const navCopy = uiCopy[locale].nav;
  const currentYear = new Date().getFullYear();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2200);
    } catch {
      // Fallback: leave mailto link accessible if clipboard is unavailable.
    }
  };

  return (
    <footer
      id="contact"
      data-i18n-stage=""
      aria-labelledby="contact-heading"
      className="relative z-10 w-full pt-10 pb-14 sm:pt-14 sm:pb-20"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        <Reveal>
          <div data-mascot-host="" className="relative">
            <SectionMascot variant="letter" className="right-5 sm:right-9" />
            <GlassSpotlight
              data-contact-band
              className="surface-panel rounded-3xl p-6 sm:p-11"
            >
            <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <h2
                  id="contact-heading"
                  className="font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-foreground sm:text-[38px]"
                >
                  {copy.heading}
                </h2>
                <p className="mt-2 max-w-[58ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                  {copy.subtitle}
                </p>
                <p className="mt-4 max-w-[52ch] text-[15px] font-medium leading-relaxed text-foreground sm:text-base">
                  {copy.invitation}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-4">
                  <a
                    data-primary-contact
                    href={`mailto:${EMAIL}`}
                    className="inline-flex min-h-11 items-center text-[15px] font-semibold text-accent underline decoration-line-strong underline-offset-4 transition-opacity duration-150 hover:opacity-80 sm:text-base"
                  >
                    {EMAIL}
                  </a>
                  <button
                    type="button"
                    data-copy-pop={copied ? "true" : undefined}
                    onClick={handleCopyEmail}
                    aria-label={copied ? copy.copiedAria : copy.copyAria}
                    className="liquid-glass-control inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-medium text-foreground-secondary hover:text-foreground"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        <span aria-live="polite">{copy.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.copy}</span>
                      </>
                    )}
                  </button>
                  <div className="w-full sm:w-auto">
                    <a
                      data-instagram=""
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-accent underline decoration-line-strong underline-offset-4 transition-opacity duration-150 hover:opacity-80 sm:text-base"
                    >
                      <InstagramIcon />
                      <span className="sr-only">Instagram</span> @rafienajwan
                    </a>
                  </div>
                </div>
              </div>

              <Magnetic className="w-fit shrink-0">
                <a
                  href={`mailto:${EMAIL}`}
                  className="cta-sheen inline-flex min-h-12 w-fit shrink-0 items-center justify-center rounded-xl bg-cta px-6 text-[15px] font-semibold text-cta-ink shadow-[0_14px_30px_-14px_rgba(14,16,24,0.38)] transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[var(--cta-solid-hover)] active:translate-y-0 sm:text-base"
                >
                  {copy.sendEmail}
                </a>
              </Magnetic>
            </div>

            <div className="relative z-10 mt-9 flex flex-col justify-between gap-4 border-t border-line pt-5 text-[13px] text-foreground-muted sm:flex-row sm:items-center sm:text-sm">
              <p>
                &copy; {currentYear} Rafie Najwan Anjasmara · {copy.location}
              </p>

              <div className="flex flex-wrap items-center gap-x-5 font-medium text-foreground-secondary">
                {[
                  { href: LINKEDIN_URL, label: "LinkedIn" },
                  { href: GITHUB_URL, label: "GitHub" },
                  { href: CV_URL, label: navCopy.openCv },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-accent"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </GlassSpotlight>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
