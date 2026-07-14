import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  id?: string;
}

export function Select({
  label,
  value,
  onChange,
  options,
  placeholder,
  error,
  hint,
  disabled,
  fullWidth,
  className,
  id,
}: SelectProps) {
  const [focused, setFocused] = useState(false);
  const inputId = id ?? `select-${label ?? Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className={cn(fullWidth && "w-full", className)}>
      {label && (
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={inputId}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cn(
            "h-10 w-full appearance-none rounded-md border bg-white pl-3 pr-9 text-sm font-body text-neutral-900",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600",
            "disabled:bg-neutral-100 disabled:text-neutral-600",
            error ? "border-danger-500" : "border-neutral-300",
            !value && "text-neutral-500",
            focused && "ring-2 ring-primary-600",
          )}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-neutral-500" aria-hidden>
          ▾
        </span>
      </div>
      {error ? <p className="field-error">{error}</p> : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}

export function SelectWrap({ children }: { children: ReactNode }) {
  return <div className="w-full">{children}</div>;
}
