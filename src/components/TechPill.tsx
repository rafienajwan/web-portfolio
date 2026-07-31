interface TechPillProps {
  label: string;
  variant?: "default" | "subtle";
}

export default function TechPill({
  label,
  variant = "default",
}: TechPillProps) {
  const base =
    "inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium transition-colors duration-150";

  const variants = {
    default:
      "bg-[rgba(167,139,250,0.1)] text-[#a78bfa] border border-[rgba(167,139,250,0.18)]",
    subtle:
      "bg-[rgba(167,139,250,0.08)] text-[#d1d5db] border border-[rgba(167,139,250,0.1)]",
  };

  return <span className={`${base} ${variants[variant]}`}>{label}</span>;
}
