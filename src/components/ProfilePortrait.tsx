import Image from "next/image";

export default function ProfilePortrait() {
  return (
    <figure
      data-hero-visual
      data-profile-portrait
      className="relative h-[100px] w-[88px] shrink-0 overflow-hidden rounded-[18px] border border-[var(--glass-border)] bg-[#f3f2f7] sm:h-[148px] sm:w-[132px]"
    >
      <Image
        data-hero-image
        src="/assets/portfolio/profile-photo-real.jpg"
        alt="Portrait of Rafie Najwan Anjasmara (Anjas)"
        fill
        priority
        sizes="(max-width: 639px) 88px, 132px"
        className="object-cover object-center"
      />
    </figure>
  );
}
