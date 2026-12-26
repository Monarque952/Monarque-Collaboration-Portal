"use client";

import React from "react";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  "primary" | "white" | "secondary" | "ghost" | "danger" | "outline-light";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  /** Affiche la pastille circulaire signature avec flèche diagonale (↗). */
  showArrowBadge?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#10241C] text-[#FBFBF9] border border-[#10241C] hover:bg-[#1B3A2E] hover:border-[#1B3A2E] font-medium",
  white:
    "bg-white text-[#10241C] border border-white hover:bg-[#F3F5F2] font-medium",
  secondary:
    "bg-[#E7ECE8] text-[#10241C] border border-transparent hover:bg-[#DAE3DC] font-medium",
  ghost:
    "bg-transparent text-[#10241C] border border-transparent hover:bg-[#E7ECE8]/70 font-medium",
  danger:
    "bg-[#D63B1E] text-white border border-[#D63B1E] hover:bg-[#B83017] font-medium",
  "outline-light":
    "bg-transparent text-[#FBFBF9] border border-[#FBFBF9]/35 hover:border-[#FBFBF9] hover:bg-[#FBFBF9]/10 font-medium",
};

const sizeClasses: Record<
  ButtonSize,
  { base: string; withBadge: string; badge: string }
> = {
  sm: {
    base: "min-h-[40px] px-4 py-2 text-xs gap-2",
    withBadge: "min-h-[42px] pl-5 pr-1.5 py-1.5 text-xs gap-3",
    badge: "h-7 w-7",
  },
  md: {
    base: "min-h-[46px] px-6 py-2.5 text-sm gap-2",
    withBadge: "min-h-[48px] pl-6 pr-1.5 py-1.5 text-sm gap-3.5",
    badge: "h-9 w-9",
  },
  lg: {
    base: "min-h-[52px] px-7 py-3 text-sm gap-2.5",
    withBadge: "min-h-[54px] pl-7 pr-2 py-2 text-sm gap-4",
    badge: "h-10 w-10",
  },
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  showArrowBadge = false,
  leftIcon,
  rightIcon,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const s = sizeClasses[size];
  const useBadge = showArrowBadge && !loading;

  const badgeColors =
    variant === "primary" || variant === "danger"
      ? "bg-white text-[#10241C]"
      : variant === "white"
        ? "bg-[#10241C] text-white"
        : "bg-[#10241C] text-white";

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "group inline-flex items-center justify-center rounded-full whitespace-nowrap shrink-0 transition-all duration-150 ease-out cursor-pointer select-none active:scale-[0.985]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10241C]",
        "disabled:opacity-55 disabled:cursor-not-allowed disabled:active:scale-100",
        variantClasses[variant],
        useBadge ? s.withBadge : s.base,
        fullWidth && "w-full justify-between",
        className,
      )}
      {...props}
    >
      <span className="inline-flex items-center gap-2 min-w-0">
        {loading ? (
          <Loader2
            className="h-4 w-4 animate-spin shrink-0"
            aria-hidden="true"
          />
        ) : (
          leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
        )}
        <span className="truncate">{children}</span>
      </span>

      {useBadge && (
        <span
          className={cn(
            "rounded-full inline-flex items-center justify-center shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-[1px] group-hover:-translate-y-[1px]",
            s.badge,
            badgeColors,
          )}
          aria-hidden="true"
        >
          <ArrowUpRight className="h-4 w-4 stroke-[2]" />
        </span>
      )}

      {!useBadge && !loading && rightIcon && (
        <span className="shrink-0 inline-flex">{rightIcon}</span>
      )}
    </button>
  );
}
