import { ReactNode } from "react";

interface ButtonProps {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  href?: string;
  onClick?: () => void;
  external?: boolean;
  className?: string;
  ariaLabel?: string;
  id?: string;
}

export default function Button({
  children,
  variant = "primary",
  href,
  onClick,
  external = false,
  className = "",
  ariaLabel,
  id,
}: ButtonProps) {
  const base =
    "inline-flex min-h-11 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-control border px-5 text-sm font-semibold transition-colors duration-150";

  const variants = {
    primary:
      "border-action bg-action text-action-contrast shadow-[var(--shadow-action)] hover:border-action-hover hover:bg-action-hover",
    secondary:
      "border-line-strong bg-surface text-foreground-secondary hover:border-action-border hover:bg-surface-raised hover:text-foreground",
    ghost:
      "border-transparent text-foreground-muted hover:bg-surface hover:text-foreground",
  };

  const classes = `${base} ${variants[variant]} ${className}`;

  if (href) {
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={classes}
        aria-label={ariaLabel}
        id={id}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={classes}
      aria-label={ariaLabel}
      id={id}
    >
      {children}
    </button>
  );
}
