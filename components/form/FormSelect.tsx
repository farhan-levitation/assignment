import React from "react";
import { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { cn } from "@/lib/utils";

interface SelectOption {
  value: string;
  label: string;
}

interface FormSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: FieldError;
  registration: Partial<UseFormRegisterReturn>;
  options: SelectOption[];
  description?: string;
  placeholder?: string;
  optional?: boolean;
}

export const FormSelect = React.forwardRef<HTMLSelectElement, FormSelectProps>(
  (
    {
      className,
      label,
      error,
      registration,
      options,
      description,
      placeholder = "Select an option",
      optional = false,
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
        <select
          className={cn(
            "block w-full rounded-md border text-gray-400 placeholder:text-gray-400 border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm",
            error && "border-red-500",
            className
          )}
          defaultValue=""
          ref={ref}
          {...registration}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="text-gray-700"
            >
              {option.label}
            </option>
          ))}
        </select>
        {description && (
          <p className="mt-1 text-sm text-gray-500 ">{description}</p>
        )}
        {error?.message && (
          <p className="mt-1 text-sm text-red-600">{error.message}</p>
        )}
      </div>
    );
  }
);

FormSelect.displayName = "FormSelect";
