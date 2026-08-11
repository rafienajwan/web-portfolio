import Image from "next/image";
import { ArrowRight, Mail } from "lucide-react";
import Button from "./Button";

const profileFacts = [
  { label: "Based in", value: "Surabaya, Indonesia" },
  { label: "Education", value: "Informatics graduate" },
  { label: "Focus", value: "Backend & cloud" },
];

export default function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="w-full pb-12 pt-24 max-[360px]:pb-6 max-[360px]:pt-20 sm:pb-16 sm:pt-28 lg:flex lg:min-h-[calc(100svh-8rem)] lg:items-center lg:py-16"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-0">
        <div className="grid items-center gap-8 max-[360px]:gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.82fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase text-foreground-muted max-[360px]:mb-3">
              <span className="h-2 w-2 shrink-0 rounded-full bg-status" aria-hidden="true" />
              Open to backend opportunities
            </p>

            <h1
              id="hero-title"
              data-hero-title
              className="max-w-[680px] text-[42px] font-bold leading-[1.02] text-foreground max-[360px]:text-[40px] sm:text-[60px] lg:text-[72px]"
            >
              Hi, I&apos;m <span className="text-action">Anjas.</span>
            </h1>

            <p className="mt-5 max-w-[580px] text-sm leading-relaxed text-foreground-muted max-[360px]:mt-3 sm:text-base sm:leading-7">
              Backend developer from Surabaya working across REST APIs,
              relational data, and cloud deployment with Go, Laravel, Node.js,
              MySQL, and Google Cloud Platform.
            </p>

            <div className="mt-7 flex flex-wrap gap-2 max-[360px]:mt-5">
              <Button href="#projects" variant="primary">
                View Work
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="#contact" variant="secondary">
                <Mail className="h-4 w-4" aria-hidden="true" />
                Contact
              </Button>
            </div>

            <ul
              data-hero-facts
              className="mt-9 hidden border-y border-line sm:grid sm:grid-cols-3"
            >
              {profileFacts.map((fact) => (
                <li
                  key={fact.label}
                  data-hero-fact
                  className="border-r border-line px-5 py-3 first:pl-0 last:border-r-0"
                >
                  <span className="text-[11px] uppercase text-foreground-subtle">
                    {fact.label}
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-foreground-secondary">
                    {fact.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <figure
            data-hero-visual
            className="relative mx-auto flex w-full max-w-[430px] items-center justify-center lg:justify-self-end"
          >
            <Image
              data-hero-image
              src="/assets/portfolio/hero-character.png"
              alt="Temporary illustrated portrait for Anjas"
              width={560}
              height={560}
              priority
              unoptimized
              className="max-h-[260px] w-auto object-contain max-[360px]:max-h-[160px] sm:max-h-[360px] lg:max-h-[430px]"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
