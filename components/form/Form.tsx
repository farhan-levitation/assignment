import React from "react";
import {
  useForm,
  FormProvider,
  SubmitHandler,
  UseFormReturn,
  FieldValues,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

export const formSchema = z
  .object({
    Name: z.string().min(2, { message: "Name must be at least 2 characters" }),
    CompanyEmail: z
      .string()
      .email({ message: "Please enter a valid CompanyEmail" }),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
    confirmPassword: z.string(),
    bio: z.string().optional(),
    dob: z.string().or(z.date()),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: "You must accept the terms and conditions",
    }),
    subscription: z.enum(["free", "pro", "enterprise"]),
    website: z
      .string()
      .url({ message: "Please enter a valid URL" })
      .optional()
      .or(z.literal("")),
    phone: z
      .string()
      .regex(/^\+?[0-9\s-]+$/, {
        message: "Please enter a valid phone number",
      })
      .optional()
      .or(z.literal("")),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type FormValues = z.infer<typeof formSchema>;

export interface FormProps<T extends FieldValues> {
  children: (methods: UseFormReturn<T>) => React.ReactNode;
  onSubmit: SubmitHandler<T>;
  className?: string;
}

export function Form({ children, onSubmit, className }: FormProps<FormValues>) {
  const methods = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      Name: "",
      CompanyEmail: "",
      password: "",
      confirmPassword: "",
      bio: "",
      dob: new Date().toISOString().split("T")[0],
      acceptTerms: false,
      subscription: "free",
      website: "",
      phone: "",
    },
  });

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(onSubmit)}
        className={className}
        noValidate
      >
        {children(methods)}
      </form>
    </FormProvider>
  );
}

// Export form components
export * from "./FormInput";
export * from "./FormTextarea";
export * from "./FormSelect";
export * from "./FormCheckbox";
