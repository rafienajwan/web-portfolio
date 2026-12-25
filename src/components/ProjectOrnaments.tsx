export function FourPointStar({
  className = "h-6 w-6",
  filled = false,
  glint = false,
  glitter = false,
}: {
  className?: string;
  filled?: boolean;
  glint?: boolean;
  glitter?: boolean;
}) {
  return (
    <span className="relative inline-flex items-center justify-center">
      {glint && (
        <span
          data-star-halo=""
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-full"
          style={{
            background:
              "radial-gradient(circle, var(--accent-text) 0%, transparent 66%)",
          }}
        />
      )}

      {/* Diagonal diffraction flare spikes that flash briefly at peak glitter */}
      {(glint || glitter) && (
        <svg
          data-star-flare=""
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] text-accent"
        >
          <path
            d="M16 1L16.9 14.5L31 16L16.9 17.5L16 31L15.1 17.5L1 16L15.1 14.5Z"
            fill="currentColor"
            fillOpacity="0.45"
          />
          <path
            d="M6.5 6.5L16 15.1L25.5 6.5L16.9 16L25.5 25.5L16 16.9L6.5 25.5L15.1 16Z"
            fill="#ffffff"
            fillOpacity="0.85"
          />
        </svg>
      )}

      {/* Main 4-point editorial star with bright white starlight core */}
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
        {filled && <circle cx="12" cy="12" r="2.6" fill="#ffffff" fillOpacity="0.92" />}
      </svg>

      {/* Micro stardust glitter specks orbiting the main star */}
      {glitter && (
        <>
          <span
            data-glitter-speck="1"
            aria-hidden="true"
            className="pointer-events-none absolute -right-2.5 -top-2 h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_6px_1px_var(--accent-text)]"
          />
          <span
            data-glitter-speck="2"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -left-2.5 h-1 w-1 rounded-full bg-white shadow-[0_0_5px_1px_var(--accent-text)]"
          />
          <span
            data-glitter-speck="3"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 right-0 h-1 w-1 rounded-full bg-accent/90"
          />
        </>
      )}
    </span>
  );
}

const skyDustPositions = [
  { className: "left-[14%] top-8", speck: "1", size: "h-1.5 w-1.5" },
  { className: "left-[24%] top-2 hidden sm:block", speck: "2", size: "h-1 w-1" },
  { className: "left-[6%] top-20 hidden md:block", speck: "3", size: "h-1.5 w-1.5" },
  { className: "right-[14%] top-9", speck: "4", size: "h-1.5 w-1.5" },
  { className: "right-[24%] top-1 hidden sm:block", speck: "1", size: "h-1 w-1" },
  { className: "right-[6%] top-22 hidden md:block", speck: "2", size: "h-1.5 w-1.5" },
  { className: "bottom-26 left-[6%] hidden lg:block", speck: "3", size: "h-1.5 w-1.5" },
  { className: "bottom-12 left-[9%] hidden lg:block", speck: "4", size: "h-1 w-1" },
  { className: "bottom-26 right-[7%] hidden lg:block", speck: "1", size: "h-1.5 w-1.5" },
  { className: "bottom-10 right-[9%] hidden lg:block", speck: "2", size: "h-1 w-1" },
] as const;

export default function ProjectOrnaments() {
  return (
    <div
      data-project-ornaments
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {/* Distant sky glitter dust field */}
      {skyDustPositions.map((dust, idx) => (
        <span
          key={idx}
          data-glitter-speck={dust.speck}
          className={`absolute rounded-full bg-accent shadow-[0_0_6px_1px_var(--accent-text)] ${dust.size} ${dust.className}`}
        />
      ))}

      {/* Top-left shimmering star cluster */}
      <span
        data-star-ornament="a"
        className="absolute left-[2%] -top-2 text-accent sm:left-[9%] sm:top-0"
      >
        <FourPointStar className="h-8 w-8 sm:h-11 sm:w-11" filled glint glitter />
      </span>
      <span
        data-star-ornament="b"
        className="absolute left-[11%] top-12 hidden text-accent/85 sm:left-[16%] sm:top-14 sm:block"
      >
        <FourPointStar className="h-5 w-5 sm:h-6 sm:w-6" glint />
      </span>
      <span
        data-star-ornament="d"
        className="absolute left-[16%] top-5 hidden text-accent/90 sm:left-[21%] sm:top-4 sm:block"
      >
        <FourPointStar className="h-3.5 w-3.5" filled glint />
      </span>

      {/* Top-right shimmering star + slow celestial orbit ring */}
      <span
        data-star-ornament="c"
        className="absolute right-[2%] -top-1 text-accent sm:right-[9%] sm:top-0"
      >
        <span className="relative inline-flex items-center justify-center">
          <svg
            data-orbit-ring=""
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 hidden h-[calc(100%+24px)] w-[calc(100%+24px)] text-accent/25 sm:block"
          >
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          </svg>
          <FourPointStar className="h-7 w-7 sm:h-10 sm:w-10" glint glitter />
        </span>
      </span>
      <span
        data-star-ornament="d"
        className="absolute right-[10%] top-12 hidden text-accent sm:right-[16%] sm:top-14 sm:block"
      >
        <FourPointStar className="h-4 w-4 sm:h-5 sm:w-5" filled glint />
      </span>
      <span
        data-star-ornament="b"
        className="absolute right-[16%] top-3 hidden text-accent/75 sm:right-[21%] sm:top-3 sm:block"
      >
        <FourPointStar className="h-3.5 w-3.5" />
      </span>

      {/* Flanking sparkling constellation near lower carousel corners (desktop) */}
      <span
        data-star-ornament="b"
        className="absolute bottom-16 left-[1%] hidden text-accent lg:block"
      >
        <FourPointStar className="h-7 w-7" filled glint glitter />
      </span>
      <span
        data-star-ornament="c"
        className="absolute bottom-28 left-[4%] hidden text-accent/75 lg:block"
      >
        <FourPointStar className="h-4 w-4" glint />
      </span>
      <span
        data-star-ornament="a"
        className="absolute bottom-18 right-[1%] hidden text-accent lg:block"
      >
        <FourPointStar className="h-9 w-9" glint glitter />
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
