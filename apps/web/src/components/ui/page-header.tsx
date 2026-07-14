import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ eyebrow, title, description, actions, className }: PageHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-6 mb-6", className)}>
      <div>
        {eyebrow && (
          <p className="text-[10px] font-mono uppercase tracking-widest text-primary-600 mb-2">{eyebrow}</p>
        )}
        <h1 className="font-display text-[28px] md:text-3xl font-semibold text-neutral-900 leading-tight">{title}</h1>
        {description && <p className="mt-2 text-base md:text-sm text-neutral-600 font-body max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
