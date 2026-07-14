interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export function Logo({ className, width = 120, height = 40 }: LogoProps) {
  return (
    <img
      src="/images/logo-sncv.png"
      alt="SNCV — Sistema Nacional de Control de Vacunas"
      width={width}
      height={height}
      className={className}
      style={{ width, height: "auto", objectFit: "contain" }}
    />
  );
}
