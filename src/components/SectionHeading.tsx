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
    <div className={`mb-10 lg:mb-12 ${className}`}>
      {label && (
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#a78bfa] opacity-80">
          {label}
        </p>
      )}
      <h2 className="text-2xl font-bold leading-tight tracking-tight text-[#f9fafb] sm:text-[28px]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9ca3af] sm:text-[15px]">
          {subtitle}
        </p>
      )}
    </div>
  );
}
