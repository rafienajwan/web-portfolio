import { Mail } from "lucide-react";

const footerLinkClass =
  "inline-flex min-h-10 items-center gap-2 text-xs font-medium text-foreground-muted transition-colors duration-150 hover:text-foreground";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-canvas py-6">
      <div className="mx-auto flex max-w-[1120px] flex-col items-center gap-4 px-5 text-center sm:px-8 md:flex-row md:justify-between md:text-left lg:px-6">
        <div>
          <p className="text-sm font-semibold text-foreground">Anjas</p>
          <p className="mt-1 text-xs text-foreground-muted">
            Backend developer - Surabaya, Indonesia
          </p>
        </div>

        <nav aria-label="Footer links" className="flex flex-wrap justify-center gap-x-5">
          <a
            href="mailto:rafie.anjasmara@gmail.com"
            aria-label="Email Anjas"
            className={footerLinkClass}
          >
            <Mail aria-hidden="true" className="h-3.5 w-3.5" />
            Email
          </a>
          <a
            href="https://www.linkedin.com/in/rafieanjasmara/"
            target="_blank"
            rel="noopener noreferrer"
            className={footerLinkClass}
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/rafienajwan"
            target="_blank"
            rel="noopener noreferrer"
            className={footerLinkClass}
          >
            GitHub
          </a>
        </nav>

        <p className="text-[11px] text-foreground-subtle">
          &copy; {currentYear} Anjas
        </p>
      </div>
    </footer>
  );
}
