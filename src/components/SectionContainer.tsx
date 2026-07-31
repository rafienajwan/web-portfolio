import { ReactNode } from "react";

interface SectionContainerProps {
  id?: string;
  children: ReactNode;
  className?: string;
}

export default function SectionContainer({
  id,
  children,
  className = "",
}: SectionContainerProps) {
  return (
    <section
      id={id}
      className={`mx-auto w-full min-w-0 max-w-[1120px] px-5 py-16 sm:px-8 sm:py-20 lg:px-6 lg:py-24 ${className}`}
    >
      {children}
    </section>
  );
}
