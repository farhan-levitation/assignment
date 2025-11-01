import React from "react";
import { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { cn } from "@/lib/utils";

interface FormTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: FieldError;
  registration: Partial<UseFormRegisterReturn>;
  description?: string;
  optional?: boolean;
  rows?: number;
}

export const FormTextarea = React.forwardRef<
  HTMLTextAreaElement,
  FormTextareaProps
>(
  (
    {
      className,
      label,
      error,
      registration,
      description,
      optional = false,
      rows = 3,
      ...props
    },
    ref
  ) => {
    return (
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {optional && <span className="text-gray-400 ml-1">(optional)</span>}
        </label>
        <textarea
          className={cn(
            "block w-full rounded-md border text-[#171717] placeholder:text-gray-400 border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm",
            error && "border-red-500",
            className
          )}
          ref={ref}
          rows={rows}
          {...registration}
          {...props}
        />
        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
        {error?.message && (
          <p className="mt-1 text-sm text-red-600">{error.message}</p>
        )}
      </div>
    );
  }
);

FormTextarea.displayName = "FormTextarea";
