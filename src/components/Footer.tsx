import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./icons/LinkedinIcon";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="border-t border-[rgba(255,255,255,0.04)] bg-[#0d1117] py-8"
      role="contentinfo"
    >
      <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-5 px-5 text-center sm:px-8 md:flex-row md:text-left lg:px-6">
        <div>
          <h2 className="text-[15px] font-semibold text-[#f9fafb]">Jasss</h2>
          <p className="mt-1 text-xs text-[#9ca3af]">
            Backend developer — Indonesia
          </p>
        </div>

        <div className="flex items-center gap-5 text-[#9ca3af]">
          <a
            href="https://github.com/rafienajwan"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className="flex items-center gap-1.5 text-xs transition-colors hover:text-[#f9fafb]"
          >
            <GithubIcon className="h-3.5 w-3.5" />
            GitHub
          </a>
          <a
            href="https://linkedin.com/in/rafieanjasmara"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            className="flex items-center gap-1.5 text-xs transition-colors hover:text-[#f9fafb]"
          >
            <LinkedinIcon className="h-3.5 w-3.5" />
            LinkedIn
          </a>
          <a
            href="mailto:rafienajwan@gmail.com"
            aria-label="Email"
            className="flex items-center gap-1.5 text-xs transition-colors hover:text-[#f9fafb]"
          >
            <Mail className="h-3.5 w-3.5" />
            Email
          </a>
        </div>

        <p className="text-[11px] text-[#6b7280]">
          &copy; {currentYear} Jasss
        </p>
      </div>
    </footer>
  );
}
