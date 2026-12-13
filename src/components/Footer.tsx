import { ArrowUp } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface-low py-7">
      <div className="mx-auto grid max-w-[1180px] gap-5 px-5 text-xs text-foreground-muted sm:grid-cols-[1fr_auto] sm:items-end sm:px-8 xl:px-0">
        <div>
          <p className="text-sm font-bold text-foreground">Anjas.</p>
          <p className="mt-1">Rafie Najwan Anjasmara / Surabaya, Indonesia</p>
        </div>

        <div className="flex items-center justify-between gap-6 sm:justify-end">
          <p>&copy; {currentYear}</p>
          <a
            href="#hero"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-foreground-secondary transition-colors duration-150 hover:text-action"
          >
            Back to top
            <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
