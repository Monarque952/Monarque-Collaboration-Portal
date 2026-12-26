"use client";

import React from "react";
import { Check } from "lucide-react";
import { WIZARD_STEPS } from "@/data/portal-content";
import { ApplicationStep } from "@/types/portal";
import { cn } from "@/lib/utils";

export interface StepProgressProps {
  currentStep: ApplicationStep;
  maxReachedStep: ApplicationStep;
  onSelectStep: (step: ApplicationStep) => void;
}

export function StepProgress({
  currentStep,
  maxReachedStep,
  onSelectStep,
}: StepProgressProps) {
  const activeMeta = WIZARD_STEPS.find((s) => s.number === currentStep)!;

  return (
    <div aria-label="Progression de la candidature">
      {/* Desktop — Segmented clean rounded chips */}
      <div className="hidden lg:block">
        <ol className="grid grid-cols-4 gap-3">
          {WIZARD_STEPS.map((step) => {
            const isCurrent = step.number === currentStep;
            const isDone = step.number < currentStep;
            const isClickable = step.number <= maxReachedStep;

            return (
              <li key={step.number}>
                <button
                  type="button"
                  disabled={!isClickable}
                  onClick={() => isClickable && onSelectStep(step.number)}
                  aria-current={isCurrent ? "step" : undefined}
                  className={cn(
                    "w-full text-left flex items-center gap-3 rounded-full px-4 py-2.5 transition-all duration-150",
                    isCurrent && "bg-[#10241C] text-[#FBFBF9]",
                    isDone &&
                      "bg-white text-[#10241C] border border-[#DCE1DC] hover:border-[#10241C]",
                    !isCurrent && !isDone && "bg-[#E7ECE8]/70 text-[#555F5A]",
                    isClickable
                      ? "cursor-pointer"
                      : "cursor-not-allowed opacity-70",
                  )}
                >
                  <span
                    className={cn(
                      "h-8 w-8 rounded-full inline-flex items-center justify-center font-mono text-xs font-medium tabular-nums shrink-0",
                      isCurrent && "bg-white text-[#10241C]",
                      isDone && "bg-[#E6F3DF] text-[#2B5816]",
                      !isCurrent && !isDone && "bg-white/80 text-[#555F5A]",
                    )}
                  >
                    {isDone ? (
                      <Check
                        className="h-3.5 w-3.5 stroke-[2.5]"
                        aria-hidden="true"
                      />
                    ) : (
                      `0${step.number}`
                    )}
                  </span>
                  <span className="text-sm font-medium truncate">
                    {step.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Mobile — Compact pill progress */}
      <div className="lg:hidden">
        <div className="flex items-baseline justify-between gap-2 mb-2.5">
          <div>
            <p className="text-xs font-mono text-[#555F5A] tabular-nums">
              Étape 0{currentStep} sur 0{WIZARD_STEPS.length}
            </p>
            <p className="text-lg font-medium text-[#10241C] tracking-tight">
              {activeMeta.label}
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#10241C] font-medium bg-[#E7ECE8] px-2.5 py-1 rounded-full">
            {Math.round((currentStep / WIZARD_STEPS.length) * 100)}%
          </span>
        </div>

        <div
          className="grid grid-cols-4 gap-1.5"
          role="tablist"
          aria-label="Étapes"
        >
          {WIZARD_STEPS.map((step) => {
            const isCurrent = step.number === currentStep;
            const isDone = step.number < currentStep;
            const isClickable = step.number <= maxReachedStep;

            return (
              <button
                key={step.number}
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onSelectStep(step.number)}
                aria-label={`Aller à l'étape ${step.number} : ${step.label}`}
                className={cn(
                  "h-1.5 w-full rounded-full transition-colors duration-200",
                  isCurrent && "bg-[#10241C]",
                  isDone && "bg-[#4E8A35]",
                  !isCurrent && !isDone && "bg-[#DCE1DC]",
                )}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
