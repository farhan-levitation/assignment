import React from 'react';
import { FieldError, UseFormRegisterReturn } from 'react-hook-form';
import { cn } from '@/lib/utils';

interface FormCheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: FieldError;
  registration: Partial<UseFormRegisterReturn>;
  description?: string;
}

export const FormCheckbox = React.forwardRef<HTMLInputElement, FormCheckboxProps>(
  ({ className, label, error, registration, description, ...props }, ref) => {
    return (
      <div className="flex items-start">
        <div className="flex items-center h-5">
          <input
            type="checkbox"
            className={cn(
              'h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500',
              error && 'border-red-500',
              className
            )}
            ref={ref}
            {...registration}
            {...props}
          />
        </div>
        <div className="ml-3 text-sm">
          <label className="font-medium text-gray-700">{label}</label>
          {description && <p className="text-gray-500">{description}</p>}
          {error?.message && <p className="mt-1 text-red-600">{error.message}</p>}
        </div>
      </div>
    );
  }
);

FormCheckbox.displayName = 'FormCheckbox';
