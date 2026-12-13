import Reveal from "./Reveal";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "@/data/links";

export default function Contact() {
  const currentYear = new Date().getFullYear();

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative w-full pt-10 pb-14 sm:pt-14 sm:pb-20"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        <Reveal>
          <div
            data-contact-band
            className="liquid-glass rounded-3xl p-6 sm:p-11"
          >
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <h2
                  id="contact-heading"
                  className="font-display text-[28px] font-bold leading-tight tracking-[-0.015em] text-foreground sm:text-4xl"
                >
                  Get in touch
                </h2>
                <p className="mt-2 max-w-[58ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                  Based in Surabaya and available for software engineering and fullstack roles.
                </p>
                <a
                  data-primary-contact
                  href="mailto:rafie.anjasmara@gmail.com"
                  className="mt-3 inline-block text-[15px] font-semibold text-accent underline decoration-line-strong underline-offset-4 transition-opacity duration-150 hover:opacity-80 sm:text-base"
                >
                  rafie.anjasmara@gmail.com
                </a>
              </div>

              <a
                href="mailto:rafie.anjasmara@gmail.com"
                className="inline-flex min-h-12 w-fit shrink-0 items-center justify-center rounded-xl bg-cta px-6 text-[15px] font-semibold text-cta-ink transition-[transform,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-solid-hover)] active:translate-y-0 sm:text-base"
              >
                Send an email
              </a>
            </div>

            <footer className="mt-9 flex flex-col justify-between gap-4 border-t border-line pt-5 text-[13px] text-foreground-muted sm:flex-row sm:items-center sm:text-sm">
              <p>&copy; {currentYear} Rafie Najwan Anjasmara · Surabaya, Indonesia</p>

              <div className="flex flex-wrap items-center gap-5 font-medium text-foreground-secondary">
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors duration-150 hover:text-accent"
                >
                  LinkedIn
                </a>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors duration-150 hover:text-accent"
                >
                  GitHub
                </a>
                <a
                  href={CV_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors duration-150 hover:text-accent"
                >
                  Open CV
                </a>
              </div>
            </footer>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
