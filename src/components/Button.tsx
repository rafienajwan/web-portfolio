"use client";

import { motion } from "framer-motion";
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
    "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer select-none min-h-11 px-5";

  const variants = {
    primary:
      "bg-[#a78bfa] text-[#0d1117] hover:bg-[#c4b5fd] active:scale-95 shadow-[0_8px_24px_rgba(167,139,250,0.15)]",
    secondary:
      "border border-[rgba(255,255,255,0.08)] bg-[#161b22] text-[#d1d5db] hover:border-[rgba(167,139,250,0.25)] hover:text-[#f9fafb] active:scale-95",
    ghost:
      "text-[#9ca3af] hover:text-[#f9fafb] hover:bg-[rgba(255,255,255,0.06)] active:scale-95",
  };

  const classes = `${base} ${variants[variant]} ${className}`;

  if (href) {
    return (
      <motion.a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={classes}
        aria-label={ariaLabel}
        id={id}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      onClick={onClick}
      className={classes}
      aria-label={ariaLabel}
      id={id}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
    >
      {children}
    </motion.button>
  );
}
