export function FourPointStar({
  className = "h-6 w-6",
  filled = false,
  glint = false,
}: {
  className?: string;
  filled?: boolean;
  glint?: boolean;
}) {
  return (
    <span className="relative inline-flex items-center justify-center">
      {glint && (
        <span
          data-star-halo=""
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2.5 rounded-full"
          style={{
            background:
              "radial-gradient(circle, var(--accent-text) 0%, transparent 68%)",
          }}
        />
      )}
      <svg
        viewBox="0 0 24 24"
        fill={filled ? "currentColor" : "none"}
        stroke={filled ? "none" : "currentColor"}
        strokeWidth={filled ? undefined : "1.45"}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`relative z-10 ${className}`}
      >
        <path d="M12 2C12.9 7.8 16.2 11.1 22 12C16.2 12.9 12.9 16.2 12 22C11.1 16.2 7.8 12.9 2 12C7.8 11.1 11.1 7.8 12 2Z" />
        {filled && <circle cx="12" cy="12" r="2.1" fill="#ffffff" fillOpacity="0.65" />}
      </svg>
    </span>
  );
}

export default function ProjectOrnaments() {
  return (
    <div
      data-project-ornaments
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {/* Top-left shimmering star cluster */}
      <span
        data-star-ornament="a"
        className="absolute left-[2%] -top-2 text-accent sm:left-[9%] sm:top-0"
      >
        <FourPointStar className="h-8 w-8 sm:h-11 sm:w-11" filled glint />
      </span>
      <span
        data-star-ornament="b"
        className="absolute left-[11%] top-12 hidden text-accent/80 sm:left-[16%] sm:top-14 sm:block"
      >
        <FourPointStar className="h-5 w-5 sm:h-6 sm:w-6" />
      </span>
      <span
        data-star-ornament="d"
        className="absolute left-[16%] top-5 hidden text-accent/85 sm:left-[21%] sm:top-4 sm:block"
      >
        <FourPointStar className="h-3.5 w-3.5" filled glint />
      </span>

      {/* Top-right shimmering star + companion */}
      <span
        data-star-ornament="c"
        className="absolute right-[2%] -top-1 text-accent sm:right-[9%] sm:top-0"
      >
        <FourPointStar className="h-7 w-7 sm:h-10 sm:w-10" glint />
      </span>
      <span
        data-star-ornament="d"
        className="absolute right-[10%] top-12 hidden text-accent sm:right-[16%] sm:top-14 sm:block"
      >
        <FourPointStar className="h-4 w-4 sm:h-5 sm:w-5" filled glint />
      </span>
      <span
        data-star-ornament="b"
        className="absolute right-[16%] top-3 hidden text-accent/70 sm:right-[21%] sm:top-3 sm:block"
      >
        <FourPointStar className="h-3.5 w-3.5" />
      </span>

      {/* Flanking sparkling constellation near lower carousel corners (desktop) */}
      <span
        data-star-ornament="b"
        className="absolute bottom-16 left-[1%] hidden text-accent lg:block"
      >
        <FourPointStar className="h-7 w-7" filled glint />
      </span>
      <span
        data-star-ornament="c"
        className="absolute bottom-28 left-[4%] hidden text-accent/70 lg:block"
      >
        <FourPointStar className="h-4 w-4" />
      </span>
      <span
        data-star-ornament="a"
        className="absolute bottom-18 right-[1%] hidden text-accent lg:block"
      >
        <FourPointStar className="h-9 w-9" glint />
      </span>
      <span
        data-star-ornament="d"
        className="absolute bottom-32 right-[4%] hidden text-accent lg:block"
      >
        <FourPointStar className="h-4 w-4" filled glint />
      </span>
    </div>
  );
}
