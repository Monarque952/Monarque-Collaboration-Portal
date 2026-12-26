import React from "react";
import {
  AlertTriangle,
  Archive,
  Check,
  Clock,
  MessageSquare,
  RotateCcw,
  X,
} from "lucide-react";
import { TrackingTimelineStep } from "@/types/portal";
import { cn } from "@/lib/utils";

export interface StatusTimelineProps {
  steps: TrackingTimelineStep[];
}

export function StatusTimeline({ steps }: StatusTimelineProps) {
  return (
    <ol
      className="relative space-y-0"
      aria-label="Historique d’avancement du dossier"
    >
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const isPositiveCurrent =
          step.state === "current" &&
          (step.status === "preselectionnee" ||
            step.status === "retenue_pour_discussion");
        const isNegativeCurrent =
          step.state === "current" &&
          (step.status === "non_retenue" || step.status === "retiree");
        const isArchivedCurrent =
          step.state === "current" && step.status === "archivee";
        const isRecontactCurrent =
          step.state === "current" && step.status === "a_recontacter";
        const isCallCurrent =
          step.state === "current" && step.status === "echange_demande";

        return (
          <li
            key={step.id}
            className="relative flex gap-4 sm:gap-5 pb-8 last:pb-0"
          >
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-[17px] top-[38px] bottom-0 w-[1.5px]",
                  step.state === "completed" ? "bg-[#10241C]" : "bg-[#D6DBD6]",
                )}
              />
            )}

            <div
              className={cn(
                "relative z-10 h-9 w-9 rounded-full shrink-0 inline-flex items-center justify-center mt-0.5",
                step.state === "completed" && "bg-[#10241C] text-white",
                isPositiveCurrent && "bg-[#4E8A35] text-white",
                isNegativeCurrent && "bg-[#D63B1E] text-white",
                (isArchivedCurrent || isRecontactCurrent) &&
                  "bg-[#555F5A] text-white",
                step.state === "action_required" &&
                  "bg-[#FFD700] text-[#10241C]",
                step.state === "current" &&
                  !isPositiveCurrent &&
                  !isNegativeCurrent &&
                  !isArchivedCurrent &&
                  !isRecontactCurrent &&
                  "bg-[#FF8D00] text-[#10241C]",
                step.state === "upcoming" && "bg-[#E7ECE8] text-[#8A948E]",
              )}
            >
              {step.state === "completed" && (
                <Check className="h-4 w-4" aria-hidden="true" />
              )}
              {step.state === "action_required" && (
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              )}
              {isPositiveCurrent && (
                <Check className="h-4 w-4" aria-hidden="true" />
              )}
              {isNegativeCurrent && (
                <X className="h-4 w-4" aria-hidden="true" />
              )}
              {isArchivedCurrent && (
                <Archive className="h-4 w-4" aria-hidden="true" />
              )}
              {isRecontactCurrent && (
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              )}
              {isCallCurrent && (
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
              )}
              {step.state === "current" &&
                !isPositiveCurrent &&
                !isNegativeCurrent &&
                !isArchivedCurrent &&
                !isRecontactCurrent &&
                !isCallCurrent && (
                  <Clock className="h-4 w-4" aria-hidden="true" />
                )}
              {step.state === "upcoming" && (
                <span
                  className="h-2 w-2 rounded-full bg-[#AAB4AE]"
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="flex-1 min-w-0 pt-1">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <h4
                  className={cn(
                    "text-[15px] font-medium leading-snug",
                    step.state === "upcoming"
                      ? "text-[#6B756F]"
                      : "text-[#10241C]",
                  )}
                >
                  {step.title}
                </h4>
                <span className="text-xs font-mono tabular-nums text-[#555F5A] shrink-0">
                  {step.dateLabel ?? "À venir"}
                </span>
              </div>
              <p
                className={cn(
                  "text-sm mt-1 leading-relaxed max-w-xl",
                  step.state === "upcoming"
                    ? "text-[#7C8680]"
                    : "text-[#555F5A]",
                )}
              >
                {step.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
