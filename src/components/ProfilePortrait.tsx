import Image from "next/image";

export default function ProfilePortrait() {
  return (
    <figure
      data-hero-visual
      data-profile-portrait
      className="group relative h-[100px] w-[88px] shrink-0 overflow-hidden rounded-[18px] border border-[var(--glass-border)] bg-white shadow-[0_12px_28px_-14px_rgba(14,16,24,0.28)] sm:h-[148px] sm:w-[132px]"
    >
      <Image
        data-hero-image
        src="/assets/portfolio/profile-photo-real.jpg"
        alt="Portrait of Rafie Najwan Anjasmara (Anjas)"
        fill
        priority
        fetchPriority="high"
        sizes="(max-width: 639px) 88px, 132px"
        className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
      />
    </figure>
  );
}
