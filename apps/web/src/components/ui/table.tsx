import { forwardRef, type HTMLAttributes, type ThHTMLAttributes, type TdHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const Table = forwardRef<HTMLTableElement, HTMLAttributes<HTMLTableElement>>(function Table(
  { className, ...rest },
  ref,
) {
  return (
    <div className="card-surface overflow-hidden">
      <div className="overflow-x-auto">
        <table ref={ref} className={cn("w-full text-sm font-body", className)} {...rest} />
      </div>
    </div>
  );
});

export const THead = ({ children }: { children: React.ReactNode }) => (
  <thead className="bg-neutral-100 border-b border-neutral-300">{children}</thead>
);

export const TBody = ({ children }: { children: React.ReactNode }) => <tbody>{children}</tbody>;

export const TR = ({ className, ...rest }: HTMLAttributes<HTMLTableRowElement>) => (
  <tr
    className={cn("border-b border-neutral-200 last:border-b-0 hover:bg-neutral-50 transition-colors", className)}
    {...rest}
  />
);

export const TH = ({ className, ...rest }: ThHTMLAttributes<HTMLTableCellElement>) => (
  <th
    className={cn(
      "text-left text-[10px] font-mono font-semibold uppercase tracking-widest text-neutral-600 px-4 py-3",
      className,
    )}
    {...rest}
  />
);

export const TD = ({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={cn("px-4 py-3 text-neutral-900 align-middle", className)} {...props} />
);
