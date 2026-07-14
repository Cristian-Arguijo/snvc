import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn("animate-pulse rounded bg-neutral-200", className)} aria-hidden />;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="card-surface flex flex-col items-center justify-center text-center py-16 md:py-12 px-6">
      {icon && <div className="mb-3 text-neutral-300 [&>svg]:h-12 [&>svg]:w-12 md:[&>svg]:h-10 md:[&>svg]:w-10">{icon}</div>}
      <h3 className="text-xl md:text-lg font-display font-semibold text-neutral-700">{title}</h3>
      {description && <p className="mt-1 text-base md:text-sm text-neutral-600 font-body max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card-surface border-l-4 border-l-danger-500 p-4 flex items-start gap-3">
      <div className="text-danger-500 font-display font-semibold text-lg leading-none mt-0.5" aria-hidden>
        !
      </div>
      <div className="flex-1">
        <p className="text-sm font-body text-neutral-900">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 text-sm font-body font-medium text-primary-600 hover:text-primary-700"
          >
            Reintentar
          </button>
        )}
      </div>
    </div>
  );
}
