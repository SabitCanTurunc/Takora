"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

function aboneNoCikar(tel: string): string {
  let digits = tel.replace(/\D/g, "");
  if (digits.startsWith("90") && digits.length > 10) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

function aboneNoFormatla(digits: string): string {
  const d = digits.slice(0, 10);
  const p1 = d.slice(0, 3);
  const p2 = d.slice(3, 6);
  const p3 = d.slice(6, 8);
  const p4 = d.slice(8, 10);
  return [p1, p2, p3, p4].filter(Boolean).join(" ");
}

export interface TelefonInputProps {
  label?: string;
  error?: string;
  hint?: string;
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function TelefonInput({
  label,
  error,
  hint,
  id,
  name,
  value,
  defaultValue = "",
  onValueChange,
  onBlur,
  placeholder = "532 123 45 67",
  required,
  disabled,
  className,
}: TelefonInputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-") || "telefon";
  const isControlled = value !== undefined;
  const [internalDigits, setInternalDigits] = React.useState(() =>
    aboneNoCikar(defaultValue)
  );

  const digits = isControlled ? aboneNoCikar(value) : internalDigits;
  const displayValue = aboneNoFormatla(digits);
  const fullValue = digits.length > 0 ? `+90 ${displayValue}` : "";

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const nextDigits = aboneNoCikar(e.target.value);
    if (!isControlled) {
      setInternalDigits(nextDigits);
    }
    const nextFormatted =
      nextDigits.length > 0 ? `+90 ${aboneNoFormatla(nextDigits)}` : "";
    onValueChange?.(nextFormatted);
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          {label}
        </label>
      )}
      <div
        className={cn(
          "flex h-10 w-full overflow-hidden rounded-lg border border-zinc-200 bg-white transition-colors",
          "focus-within:ring-2 focus-within:ring-zinc-900 focus-within:border-transparent",
          "dark:border-zinc-700 dark:bg-zinc-900 dark:focus-within:ring-zinc-400",
          error && "border-red-500 focus-within:ring-red-500",
          disabled && "cursor-not-allowed opacity-50",
          className
        )}
      >
        <span className="flex items-center px-3 text-sm font-medium text-zinc-600 bg-zinc-50 border-r border-zinc-200 select-none shrink-0 dark:bg-zinc-800/70 dark:text-zinc-300 dark:border-zinc-700">
          +90
        </span>
        <input
          id={inputId}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder={placeholder}
          value={displayValue}
          onChange={handleChange}
          onBlur={onBlur}
          required={required}
          disabled={disabled}
          className="flex-1 min-w-0 bg-transparent px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-white dark:placeholder:text-zinc-500"
        />
      </div>
      {name && <input type="hidden" name={name} value={fullValue} />}
      {error && <p className="text-xs text-red-600">{error}</p>}
      {hint && !error && <p className="text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}
