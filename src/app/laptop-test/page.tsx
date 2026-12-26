import type { Metadata } from "next";
import LuxuryLaptop3D from "@/components/LuxuryLaptop3D";
import Navbar from "@/components/Navbar";
import PetalArcBackdrop from "@/components/PetalArcBackdrop";
import { LightLaptop, TimedLaptop } from "./TimedLaptop";

/* A temporary page to compare the laptop's turn on a real phone. Nothing links here. */
export const metadata: Metadata = {
  title: "Laptop turn",
  robots: { index: false, follow: false },
};

const versions = [<LuxuryLaptop3D key="1" />, <TimedLaptop key="2" />, <LightLaptop key="3" />];

export default function LaptopTest() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <PetalArcBackdrop />
      <Navbar />
      <main className="relative z-10">
        {versions.map((laptop, index) => (
          // On a phone every laptop starts as low in the window as the one on the homepage.
          <section
            key={index}
            data-laptop-stage={index + 1}
            className="mx-auto min-h-[1750px] w-full max-w-[1180px] px-5 pt-24 sm:px-8 xl:px-0"
          >
            <div className="h-[594px]">
              <h2 className="font-display text-[220px] font-bold leading-[1.1] tracking-[-0.04em] text-foreground">
                {index + 1}
              </h2>
              <p className="max-w-[30ch] text-[17px] leading-relaxed text-foreground-secondary">
                Scroll down past the laptop, then back up. Try it slowly and with a quick flick.
              </p>
            </div>
            <div className="sm:mx-auto sm:max-w-[600px]">{laptop}</div>
          </section>
        ))}
        <p className="h-[60vh] px-5 text-center text-[17px] text-foreground-secondary">That was the last one.</p>
      </main>
    </div>
  );
}
