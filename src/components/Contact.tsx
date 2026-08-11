import { ArrowUpRight, Mail } from "lucide-react";
import SectionContainer from "./SectionContainer";
import SectionHeading from "./SectionHeading";

const socialLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/rafieanjasmara/",
  },
  {
    label: "GitHub",
    href: "https://github.com/rafienajwan",
  },
];

export default function Contact() {
  return (
    <div data-contact-band className="bg-action" id="contact">
      <SectionContainer className="border-action-contrast/15 py-14 sm:py-16 lg:py-20">
        <SectionHeading
          index="03"
          tone="contrast"
          eyebrow="Contact"
          title="Start a conversation."
          subtitle="Open to backend engineering opportunities and project conversations involving APIs, databases, or cloud deployment."
        />

        <div className="grid gap-5 sm:grid-cols-[5rem_minmax(0,1fr)]">
          <p className="font-mono text-xs font-semibold text-action-contrast/70">
            EMAIL
          </p>
          <div>
            <a
              data-primary-contact
              href="mailto:rafie.anjasmara@gmail.com"
              className="inline-flex max-w-full items-center gap-3 border-b border-action-contrast/35 pb-2 text-lg font-semibold text-action-contrast transition-colors duration-150 hover:border-action-contrast sm:text-3xl lg:text-[40px]"
            >
              <Mail aria-hidden="true" className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
              <span className="min-w-0 break-all">rafie.anjasmara@gmail.com</span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-5 w-5 shrink-0 sm:h-7 sm:w-7"
              />
            </a>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-action-contrast/20 pt-5">
              <span className="text-[11px] font-semibold uppercase text-action-contrast/65">
                Elsewhere
              </span>
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-action-contrast transition-opacity duration-150 hover:opacity-65"
                >
                  {link.label}
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
