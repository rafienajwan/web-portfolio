interface SectionHeadingProps {
  label?: string;
  title: string;
  subtitle?: string;
  className?: string;
}

export default function SectionHeading({
  label,
  title,
  subtitle,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`mb-9 lg:mb-11 ${className}`}>
      {label && (
        <p className="mb-3 text-[11px] font-semibold uppercase text-action">
          {label}
        </p>
      )}
      <h2 className="text-2xl font-semibold leading-tight text-foreground sm:text-[28px]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground-muted sm:text-[15px]">
          {subtitle}
        </p>
      )}
    </div>
  );
}
