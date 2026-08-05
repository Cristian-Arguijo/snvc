export type IconName =
  | "dashboard"
  | "syringe"
  | "clock"
  | "check-circle"
  | "x-circle"
  | "history"
  | "users"
  | "baby"
  | "qr"
  | "id"
  | "info";

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  alt?: string;
}

const SHARED_PROPS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function IconPath({ name }: { name: IconName }) {
  switch (name) {
    case "dashboard":
      return (
        <>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </>
      );
    case "syringe":
      return (
        <g transform="rotate(45 12 12)">
          <rect x="5" y="9.5" width="9" height="5" rx="1" />
          <path d="M14 12h6M18.5 10l2 2-2 2" />
          <path d="M3 12h2" />
          <path d="M8 9.5v5M11 9.5v5" />
        </g>
      );
    case "clock":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5v5l3.2 2" />
        </>
      );
    case "check-circle":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8.2 12.3l2.6 2.6 5-5.4" />
        </>
      );
    case "x-circle":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9 9l6 6M15 9l-6 6" />
        </>
      );
    case "history":
      return (
        <>
          <path d="M6.5 3.5h8l4 4v13a1 1 0 01-1 1h-11a1 1 0 01-1-1v-16a1 1 0 011-1z" />
          <path d="M14.5 3.5v4h4" />
          <path d="M9 12h6M9 15.5h6M9 8.5h1.5" />
        </>
      );
    case "users":
      return (
        <>
          <circle cx="8.5" cy="8.5" r="3" />
          <path d="M2.8 19c0-3.1 2.5-5.3 5.7-5.3s5.7 2.2 5.7 5.3" />
          <circle cx="17" cy="9.5" r="2.3" />
          <path d="M15.2 13.6c2.4.3 4.3 2.2 4.3 4.6" />
        </>
      );
    case "baby":
      return (
        <>
          <circle cx="12" cy="7.5" r="3.2" />
          <path d="M12 10.7c-3.3 0-5.8 2.3-5.8 6.3 0 1.4 2.6 2.5 5.8 2.5s5.8-1.1 5.8-2.5c0-4-2.5-6.3-5.8-6.3z" />
          <circle cx="10.6" cy="7.2" r="0.4" fill="currentColor" stroke="none" />
          <circle cx="13.4" cy="7.2" r="0.4" fill="currentColor" stroke="none" />
        </>
      );
    case "qr":
      return (
        <>
          <rect x="3.5" y="3.5" width="6" height="6" rx="0.8" />
          <rect x="14.5" y="3.5" width="6" height="6" rx="0.8" />
          <rect x="3.5" y="14.5" width="6" height="6" rx="0.8" />
          <path d="M14.5 14.5h2.5v2.5h-2.5zM19 14.5h1.5v1.5M14.5 19h1.5v1.5M19 19h1.5v1.5" />
        </>
      );
    case "id":
      return (
        <>
          <rect x="3" y="5.5" width="18" height="13" rx="1.6" />
          <circle cx="8.5" cy="11" r="1.8" />
          <path d="M5.8 15.5c0-1.6 1.2-2.6 2.7-2.6s2.7 1 2.7 2.6" />
          <path d="M14 10h4M14 13h4" />
        </>
      );
    case "info":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 11v5" />
          <circle cx="12" cy="8.2" r="0.4" fill="currentColor" stroke="none" />
        </>
      );
  }
}

export function Icon({ name, size = 20, className, alt }: IconProps) {
  return (
    <svg
      {...SHARED_PROPS}
      width={size}
      height={size}
      className={className}
      role={alt ? "img" : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
    >
      <IconPath name={name} />
    </svg>
  );
}
