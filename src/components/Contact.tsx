import { Mail } from "lucide-react";
import Button from "./Button";
import SectionContainer from "./SectionContainer";

export default function Contact() {
  return (
    <div className="bg-canvas" id="contact">
      <SectionContainer className="py-16 sm:py-20">
        <div className="mx-auto max-w-xl text-center">
          <p className="mb-3 text-[11px] font-semibold uppercase text-action">
            Contact
          </p>
          <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">
            Let&apos;s Connect
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-foreground-muted">
            Open to backend engineering opportunities and project conversations
            involving APIs, databases, or cloud deployment.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Button
              href="mailto:rafie.anjasmara@gmail.com"
              id="contact-email"
              variant="primary"
            >
              <Mail aria-hidden="true" className="h-4 w-4" />
              Email Me
            </Button>
            <Button
              href="https://www.linkedin.com/in/rafieanjasmara/"
              id="contact-linkedin"
              external
              variant="secondary"
            >
              LinkedIn
            </Button>
            <Button
              href="https://github.com/rafienajwan"
              id="contact-github"
              external
              variant="secondary"
            >
              GitHub
            </Button>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
