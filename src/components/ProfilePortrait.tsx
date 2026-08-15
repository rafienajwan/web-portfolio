import Image from "next/image";

export default function ProfilePortrait() {
  return (
    <figure
      data-hero-visual
      data-profile-portrait
      className="relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-full border border-line bg-surface max-[360px]:max-w-[160px] sm:max-w-[360px] lg:max-w-[430px] lg:justify-self-end"
    >
      <Image
        data-hero-image
        src="/assets/portfolio/profile-photo.png"
        alt="Portrait of Anjas"
        fill
        priority
        unoptimized
        sizes="(max-width: 360px) 160px, (max-width: 639px) 260px, (max-width: 1023px) 360px, 430px"
        className="object-cover object-center"
      />
    </figure>
  );
}
