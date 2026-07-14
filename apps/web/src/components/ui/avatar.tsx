import { cn } from "@/lib/cn";

interface AvatarProps {
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

export function Avatar({ label, size = "md", className }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-tint-cyan font-display font-semibold text-primary-700",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {label}
    </span>
  );
}
