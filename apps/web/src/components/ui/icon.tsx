interface IconProps {
  name: "chart" | "globe" | "cog" | "id";
  size?: number;
  className?: string;
  alt?: string;
}

const ICON_SRCS: Record<IconProps["name"], string> = {
  chart: "/images/icon-chart.png",
  globe: "/images/icon-globe.png",
  cog: "/images/icon-cog.png",
  id: "/images/icon-id.png",
};

const ICON_ALTS: Record<IconProps["name"], string> = {
  chart: "Dashboard",
  globe: "Panel nacional",
  cog: "Configuración",
  id: "Identificación",
};

export function Icon({ name, size = 20, className, alt }: IconProps) {
  return (
    <img
      src={ICON_SRCS[name]}
      alt={alt ?? ICON_ALTS[name]}
      width={size}
      height={size}
      className={className}
      aria-hidden={alt ? undefined : true}
      style={{ width: size, height: size, objectFit: "contain" }}
    />
  );
}
