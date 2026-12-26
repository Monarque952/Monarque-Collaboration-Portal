import React from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertVariant = "info" | "success" | "warning" | "error";

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const styles: Record<AlertVariant, { wrap: string; icon: React.ReactNode }> = {
  info: {
    wrap: "bg-[#E8EFEA] text-[#10241C]",
    icon: (
      <Info
        className="h-4.5 w-4.5 shrink-0 text-[#10241C] mt-0.5"
        aria-hidden="true"
      />
    ),
  },
  success: {
    wrap: "bg-[#E6F3DF] text-[#214510]",
    icon: (
      <CheckCircle2
        className="h-4.5 w-4.5 shrink-0 text-[#3F7A20] mt-0.5"
        aria-hidden="true"
      />
    ),
  },
  warning: {
    wrap: "bg-[#FFF8D6] text-[#5E4900]",
    icon: (
      <AlertTriangle
        className="h-4.5 w-4.5 shrink-0 text-[#9B7A00] mt-0.5"
        aria-hidden="true"
      />
    ),
  },
  error: {
    wrap: "bg-[#FCEAE6] text-[#7D1A09]",
    icon: (
      <AlertCircle
        className="h-4.5 w-4.5 shrink-0 text-[#D63B1E] mt-0.5"
        aria-hidden="true"
      />
    ),
  },
};

export function Alert({
  variant = "info",
  title,
  children,
  action,
  onDismiss,
  className,
}: AlertProps) {
  const cfg = styles[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-[18px] px-5 py-4 text-sm leading-relaxed",
        cfg.wrap,
        className,
      )}
    >
      {cfg.icon}
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div className="text-sm leading-relaxed">{children}</div>
        {action && <div className="mt-3.5">{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fermer le message"
          className="shrink-0 p-1.5 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
