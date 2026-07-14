import { cn } from "@/lib/cn";

export type LoginMethodIcon = "qr" | "id" | "code";

interface LoginMethodButtonProps {
  icon: LoginMethodIcon;
  label: string;
  selected: boolean;
  onPress: () => void;
}

function QrIcon({ className }: { className?: string }) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden
    >
      <rect x="2" y="2" width="9" height="9" rx="1" fill="currentColor" />
      <rect x="21" y="2" width="9" height="9" rx="1" fill="currentColor" />
      <rect x="2" y="21" width="9" height="9" rx="1" fill="currentColor" />
      <rect x="4" y="4" width="5" height="5" fill="#10B6DD" />
      <rect x="23" y="4" width="5" height="5" fill="#10B6DD" />
      <rect x="4" y="23" width="5" height="5" fill="#10B6DD" />
      <rect x="13" y="13" width="6" height="6" fill="currentColor" />
      <rect x="14" y="14" width="4" height="4" fill="#10B6DD" />
      <rect x="21" y="14" width="3" height="3" fill="currentColor" />
      <rect x="14" y="21" width="3" height="3" fill="currentColor" />
      <rect x="21" y="21" width="3" height="3" fill="currentColor" />
      <rect x="25" y="25" width="3" height="3" fill="currentColor" />
    </svg>
  );
}

function IdIcon({ className }: { className?: string }) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden
    >
      <rect x="4" y="6" width="24" height="20" rx="2" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="14" r="3" stroke="currentColor" strokeWidth="2" />
      <path
        d="M7 22c1.5-3 3.5-4 5-4s3.5 1 5 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line x1="18" y1="12" x2="25" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="18" y1="16" x2="25" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="18" y1="20" x2="22" y2="20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CodeIcon({ className }: { className?: string }) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden
    >
      <circle cx="16" cy="11" r="5" stroke="currentColor" strokeWidth="2" />
      <path
        d="M6 27c1.5-5 5.5-8 10-8s8.5 3 10 8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="26" cy="8" r="2" fill="currentColor" />
      <path
        d="M22 4l1 2 2 .5-1.5 1.5.5 2-2-1-2 1 .5-2L21 4z"
        fill="currentColor"
      />
    </svg>
  );
}

const ICONS: Record<LoginMethodIcon, (props: { className?: string }) => JSX.Element> = {
  qr: QrIcon,
  id: IdIcon,
  code: CodeIcon,
};

export function LoginMethodButton({ icon, label, selected, onPress }: LoginMethodButtonProps) {
  const Icon = ICONS[icon];
  return (
    <button
      type="button"
      onClick={onPress}
      aria-pressed={selected}
      aria-label={label}
      className={cn(
        "w-full h-16 md:h-[69px] md:w-[291px] rounded-[25px] flex items-center overflow-hidden",
        "bg-primary-600 transition-all duration-150",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-600",
        selected
          ? "shadow-[4px_4px_4px_0px_rgba(148,150,153,1)] opacity-100"
          : "shadow-none opacity-90 hover:opacity-100 active:opacity-100",
      )}
    >
      <span className="w-12 h-12 md:w-[58px] md:h-[58px] ml-4 md:ml-[22px] flex items-center justify-center shrink-0 text-white">
        <Icon className="w-7 h-7 md:w-8 md:h-8" />
      </span>
      <span className="flex-1 flex items-center justify-center pr-4 md:pr-6 text-center text-white font-display font-semibold text-base md:text-lg tracking-wide whitespace-pre-line">
        {label}
      </span>
    </button>
  );
}
