"use client";

import React from "react";
import { AlertCircle, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface BaseFieldProps {
  id: string;
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  className?: string;
}

export interface TextFieldProps
  extends
    BaseFieldProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> {}

export function TextField({
  id,
  label,
  required,
  helperText,
  error,
  className,
  ...props
}: TextFieldProps) {
  const describedBy = [
    helperText ? `${id}-hint` : "",
    error ? `${id}-error` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label
        htmlFor={id}
        className="text-sm font-medium text-[#10241C] flex items-center gap-1"
      >
        <span>{label}</span>
        {required && (
          <span className="text-[#D63B1E]" aria-hidden="true">
            *
          </span>
        )}
        {!required && (
          <span className="text-xs font-normal text-[#555F5A] ml-1">
            (facultatif)
          </span>
        )}
      </label>

      <input
        id={id}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy || undefined}
        className={cn(
          "w-full min-h-[50px] px-4 py-3 bg-white text-[#10241C] text-[15px] rounded-[14px] border transition-colors duration-150",
          "placeholder:text-[#8A948E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20",
          error
            ? "border-[#D63B1E] bg-[#FFF8F6]"
            : "border-[#DCE1DC] hover:border-[#AAB4AE] focus:border-[#10241C]",
        )}
        {...props}
      />

      {helperText && !error && (
        <p id={`${id}-hint`} className="text-xs text-[#555F5A] leading-relaxed">
          {helperText}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-[#B83017] flex items-start gap-1.5 leading-snug"
        >
          <AlertCircle
            className="h-3.5 w-3.5 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface TextAreaFieldProps
  extends
    BaseFieldProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {
  maxChars?: number;
  currentLength?: number;
}

export function TextAreaField({
  id,
  label,
  required,
  helperText,
  error,
  maxChars,
  currentLength,
  className,
  rows = 4,
  ...props
}: TextAreaFieldProps) {
  const describedBy = [
    helperText ? `${id}-hint` : "",
    error ? `${id}-error` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={id}
          className="text-sm font-medium text-[#10241C] flex items-center gap-1"
        >
          <span>{label}</span>
          {required && (
            <span className="text-[#D63B1E]" aria-hidden="true">
              *
            </span>
          )}
          {!required && (
            <span className="text-xs font-normal text-[#555F5A] ml-1">
              (facultatif)
            </span>
          )}
        </label>
        {typeof maxChars === "number" && typeof currentLength === "number" && (
          <span
            className={cn(
              "text-xs font-mono tabular-nums",
              currentLength > maxChars
                ? "text-[#B83017] font-medium"
                : "text-[#555F5A]",
            )}
          >
            {currentLength} / {maxChars}
          </span>
        )}
      </div>

      <textarea
        id={id}
        rows={rows}
        maxLength={maxChars}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy || undefined}
        className={cn(
          "w-full px-4 py-3.5 bg-white text-[#10241C] text-[15px] leading-relaxed rounded-[14px] border transition-colors duration-150 resize-y",
          "placeholder:text-[#8A948E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20",
          error
            ? "border-[#D63B1E] bg-[#FFF8F6]"
            : "border-[#DCE1DC] hover:border-[#AAB4AE] focus:border-[#10241C]",
        )}
        {...props}
      />

      {helperText && !error && (
        <p id={`${id}-hint`} className="text-xs text-[#555F5A] leading-relaxed">
          {helperText}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-[#B83017] flex items-start gap-1.5 leading-snug"
        >
          <AlertCircle
            className="h-3.5 w-3.5 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps
  extends
    BaseFieldProps,
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  options: SelectOption[];
  placeholder?: string;
}

export function SelectField({
  id,
  label,
  required,
  helperText,
  error,
  options,
  placeholder = "Sélectionner une option",
  className,
  ...props
}: SelectFieldProps) {
  const describedBy = [
    helperText ? `${id}-hint` : "",
    error ? `${id}-error` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label
        htmlFor={id}
        className="text-sm font-medium text-[#10241C] flex items-center gap-1"
      >
        <span>{label}</span>
        {required && (
          <span className="text-[#D63B1E]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="relative">
        <select
          id={id}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy || undefined}
          className={cn(
            "w-full min-h-[50px] appearance-none pl-4 pr-10 py-3 bg-white text-[#10241C] text-[15px] rounded-[14px] border transition-colors duration-150 cursor-pointer",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20",
            error
              ? "border-[#D63B1E] bg-[#FFF8F6]"
              : "border-[#DCE1DC] hover:border-[#AAB4AE] focus:border-[#10241C]",
          )}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="h-4 w-4 text-[#555F5A] pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>

      {helperText && !error && (
        <p id={`${id}-hint`} className="text-xs text-[#555F5A] leading-relaxed">
          {helperText}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-[#B83017] flex items-start gap-1.5 leading-snug"
        >
          <AlertCircle
            className="h-3.5 w-3.5 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface CheckboxFieldProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  error?: string;
}

export function CheckboxField({
  id,
  checked,
  onChange,
  label,
  error,
}: CheckboxFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="flex items-start gap-3 cursor-pointer select-none group"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={Boolean(error) || undefined}
          className="mt-1 h-4.5 w-4.5 shrink-0 rounded-[4px] border border-[#10241C] accent-[#10241C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10241C] cursor-pointer"
        />
        <span className="text-sm text-[#10241C] leading-relaxed">{label}</span>
      </label>
      {error && (
        <p
          role="alert"
          className="pl-7 text-xs font-medium text-[#B83017] flex items-start gap-1.5"
        >
          <AlertCircle
            className="h-3.5 w-3.5 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
