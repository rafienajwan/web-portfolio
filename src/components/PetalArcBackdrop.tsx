export default function PetalArcBackdrop() {
  return (
    <div
      data-petal-backdrop
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        data-petal-arc="a"
        className="absolute -left-[18%] -top-[14%] h-[62vw] min-h-[420px] w-[72vw] min-w-[420px] rounded-full blur-[110px]"
        style={{ background: "radial-gradient(circle at 45% 45%, var(--arc-teal), transparent 68%)" }}
      />
      <div
        data-petal-arc="b"
        className="absolute -right-[16%] top-[6%] h-[68vw] min-h-[460px] w-[78vw] min-w-[460px] rounded-full blur-[120px]"
        style={{ background: "radial-gradient(circle at 50% 45%, var(--arc-violet), transparent 68%)" }}
      />
      <div
        data-petal-arc="c"
        className="absolute -bottom-[18%] left-[14%] h-[58vw] min-h-[400px] w-[72vw] min-w-[440px] rounded-full blur-[115px]"
        style={{ background: "radial-gradient(circle at 50% 50%, var(--arc-pink), transparent 70%)" }}
      />
    </div>
  );
}
