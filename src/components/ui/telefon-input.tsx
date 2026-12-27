"use client";

import * as React from "react";
import { cn, telefonAboneNo, formatAboneNo } from "@/lib/utils";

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
    telefonAboneNo(defaultValue)
  );

  const digits = isControlled ? telefonAboneNo(value) : internalDigits;
  const displayValue = formatAboneNo(digits);
  const fullValue = digits.length > 0 ? `+90 ${displayValue}` : "";

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    let nextDigits = telefonAboneNo(raw);

    const inputType = (e.nativeEvent as InputEvent | undefined)?.inputType;
    if (
      inputType === "deleteContentBackward" &&
      raw.length === displayValue.length - 1 &&
      nextDigits === digits
    ) {
      const caret = e.target.selectionStart ?? raw.length;
      const digitIdx = raw.slice(0, caret).replace(/\D/g, "").length - 1;
      if (digitIdx >= 0) {
        nextDigits = digits.slice(0, digitIdx) + digits.slice(digitIdx + 1);
      }
    }

    if (!isControlled) {
      setInternalDigits(nextDigits);
    }
    const nextFormatted =
      nextDigits.length > 0 ? `+90 ${formatAboneNo(nextDigits)}` : "";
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
