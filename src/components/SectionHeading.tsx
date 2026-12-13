interface SectionHeadingProps {
  index: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  className?: string;
}

export default function SectionHeading({
  index,
  eyebrow,
  title,
  subtitle,
  className = "",
}: SectionHeadingProps) {
  return (
    <header
      data-section-heading
      className={`mb-10 grid gap-5 sm:grid-cols-[5rem_minmax(0,1fr)] lg:mb-14 ${className}`}
    >
      <div className="flex items-center gap-3 sm:block">
        <p
          data-section-index
          className="font-mono text-xs font-semibold text-action"
        >
          {index} /
        </p>
        <span
          data-section-rule
          aria-hidden="true"
          className="h-px flex-1 bg-line-strong sm:mt-3 sm:block sm:w-full"
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.72fr)] lg:items-end lg:gap-12">
        <div>
          {eyebrow && (
            <p className="mb-2 text-[11px] font-semibold uppercase text-foreground-muted">
              {eyebrow}
            </p>
          )}
          <h2 className="font-display text-4xl font-bold leading-[1.02] text-foreground sm:text-5xl lg:text-[56px]">
            {title}
          </h2>
        </div>

        {subtitle && (
          <p className="max-w-xl text-sm leading-relaxed text-foreground-muted sm:text-[15px] lg:justify-self-end">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
}
