interface SectionHeadingProps {
  index: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  className?: string;
  tone?: "default" | "contrast";
}

export default function SectionHeading({
  index,
  eyebrow,
  title,
  subtitle,
  className = "",
  tone = "default",
}: SectionHeadingProps) {
  const isContrast = tone === "contrast";

  return (
    <header
      data-section-heading
      className={`mb-10 grid gap-5 sm:grid-cols-[5rem_minmax(0,1fr)] lg:mb-14 ${className}`}
    >
      <p
        data-section-index
        className={`font-mono text-xs font-semibold ${isContrast ? "text-action-contrast" : "text-action"}`}
      >
        {index} /
      </p>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.72fr)] lg:items-end lg:gap-12">
        <div>
          {eyebrow && (
            <p
              className={`mb-2 text-[11px] font-semibold uppercase ${isContrast ? "text-action-contrast/70" : "text-foreground-muted"}`}
            >
              {eyebrow}
            </p>
          )}
          <h2
            className={`text-3xl font-semibold leading-tight sm:text-[38px] ${isContrast ? "text-action-contrast" : "text-foreground"}`}
          >
            {title}
          </h2>
        </div>

        {subtitle && (
          <p
            className={`max-w-xl text-sm leading-relaxed sm:text-[15px] lg:justify-self-end ${isContrast ? "text-action-contrast/75" : "text-foreground-muted"}`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
}
