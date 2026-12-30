import { useId } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface TakoraLogoProps {
  className?: string;
  showText?: boolean;
  href?: string;
  invertText?: boolean;
}

export function TakoraLogo({
  className,
  showText = true,
  href = "/dashboard",
  invertText = false,
}: TakoraLogoProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const bgGradientId = `takora-logo-bg-${rawId}`;
  const accentGradientId = `takora-logo-accent-${rawId}`;

  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5 group shrink-0", className)}
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={bgGradientId}
            x1="0"
            y1="0"
            x2="36"
            y2="36"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#18181b" />
            <stop offset="100%" stopColor="#27272a" />
          </linearGradient>
          <linearGradient
            id={accentGradientId}
            x1="8"
            y1="8"
            x2="28"
            y2="28"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="9" fill={`url(#${bgGradientId})`} />
        <rect
          x="0.75"
          y="0.75"
          width="34.5"
          height="34.5"
          rx="8.25"
          stroke="#ffffff"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
        <path d="M9.5 10.5H26.5L24.5 14.5H9.5V10.5Z" fill="#ffffff" />
        <path d="M15.75 14.5H20.25V26.5L15.75 24.5V14.5Z" fill="#ffffff" />
        <path
          d="M22.5 17.5L27 14.5V20.5L22.5 23.5V17.5Z"
          fill={`url(#${accentGradientId})`}
        />
      </svg>
      {showText && (
        <span
          className={cn(
            "text-[17px] font-bold tracking-tight",
            invertText ? "text-white" : "text-zinc-900 dark:text-white"
          )}
        >
          Takora
        </span>
      )}
    </Link>
  );
}
