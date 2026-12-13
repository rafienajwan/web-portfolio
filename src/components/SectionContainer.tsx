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
      data-editorial-section
      className={`mx-auto w-full min-w-0 max-w-[1180px] border-t border-line px-5 py-16 sm:px-8 sm:py-24 xl:px-0 lg:py-32 ${className}`}
    >
      {children}
    </section>
  );
}
