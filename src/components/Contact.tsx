import { ArrowUpRight } from "lucide-react";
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
    <div className="bg-canvas" id="contact">
      <SectionContainer>
        <SectionHeading
          index="04"
          eyebrow="Contact"
          title="Start a conversation."
          subtitle="Open to backend engineering opportunities and project conversations involving APIs, databases, or cloud deployment."
        />

        <div className="grid gap-5 sm:grid-cols-[5rem_minmax(0,1fr)]">
          <p className="font-mono text-xs text-foreground-subtle">EMAIL</p>
          <div>
            <a
              data-primary-contact
              href="mailto:rafie.anjasmara@gmail.com"
              className="inline-flex max-w-full items-center gap-3 border-b border-line-strong pb-2 text-xl font-semibold text-foreground transition-colors duration-150 hover:border-action hover:text-action sm:text-3xl lg:text-[40px]"
            >
              <span className="min-w-0 break-all">rafie.anjasmara@gmail.com</span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-5 w-5 shrink-0 sm:h-7 sm:w-7"
              />
            </a>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-line pt-5">
              <span className="text-[11px] font-semibold uppercase text-foreground-subtle">
                Elsewhere
              </span>
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-foreground-secondary transition-colors duration-150 hover:text-action"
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
