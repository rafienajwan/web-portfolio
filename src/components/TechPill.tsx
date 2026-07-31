interface TechPillProps {
  label: string;
  variant?: "default" | "subtle";
}

export default function TechPill({
  label,
  variant = "default",
}: TechPillProps) {
  const base =
    "inline-flex items-center whitespace-nowrap rounded-control border px-2 py-1 text-[11px] font-medium transition-colors duration-150";

  const variants = {
    default:
      "border-action-border bg-action-soft text-action",
    subtle:
      "border-line bg-surface-raised text-foreground-secondary",
  };

  return <span className={`${base} ${variants[variant]}`}>{label}</span>;
}
