export function AuthDecorativeBg() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><path d='M14 14l20 20M34 14L14 34' stroke='%23E5E7EB' stroke-width='1.2' stroke-linecap='round'/><circle cx='24' cy='24' r='1' fill='%23E5E7EB'/></svg>\")",
        backgroundRepeat: "repeat",
        backgroundSize: "48px 48px",
        opacity: 0.5,
      }}
    />
  );
}
