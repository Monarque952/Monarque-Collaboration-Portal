import React from "react";
import { cn } from "@/lib/utils";

export interface EditorialCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: "white" | "sage" | "sand" | "dark";
  bordered?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const toneClasses = {
  white: "bg-white text-[#10241C]",
  sage: "bg-[#E8EFEA] text-[#10241C]",
  sand: "bg-[#EFECE2] text-[#10241C]",
  dark: "bg-[#10241C] text-[#FBFBF9]",
};

const paddingClasses = {
  none: "p-0",
  sm: "p-5 sm:p-6",
  md: "p-6 sm:p-8",
  lg: "p-7 sm:p-10",
};

export function EditorialCard({
  tone = "white",
  bordered = true,
  padding = "md",
  className,
  children,
  ...props
}: EditorialCardProps) {
  return (
    <div
      className={cn(
        "rounded-[28px]",
        toneClasses[tone],
        bordered &&
          (tone === "dark"
            ? "border border-[#FBFBF9]/12"
            : tone === "white"
              ? "border border-[#E2E5E1]"
              : "border border-transparent"),
        paddingClasses[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
