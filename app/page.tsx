"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { UseFormReturn } from "react-hook-form";
import {
  Form,
  FormInput,
  FormTextarea,
  FormSelect,
  FormCheckbox,
  FormValues,
} from "@/components/form/Form";

const subscriptionOptions = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro ($9.99/month)" },
  { value: "enterprise", label: "Enterprise (Contact Sales)" },
];

export default function Home() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormValues | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [apiResponse, setApiResponse] = useState<{ message: string } | null>(null);
  const formRef = useRef<UseFormReturn<FormValues> | null>(null);

  const onSubmit = (data: FormValues) => {
    console.log("Form submitted:", data);
    setFormData(data);
    setApiResponse(null);
  };

  const handleSaveToDatabase = async () => {
    if (!formRef.current) return;
    if (!formData) return;

    setIsSaving(true);
    try {
      const response = await fetch("/api/forms/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save to database");
      }

      const successMessage = result.message || "Your data has been saved successfully!";
      toast.success(successMessage);
      setApiResponse({ message: successMessage });
      // Reset the form
      formRef.current.reset();
      setFormData(null);
      // Refresh the page to show updated data
      router.refresh();
    } catch (error) {
      console.error("Error saving to database:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to save to database"
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Sign Up</h1>
          <p className="mt-2 text-gray-600">
            Please fill in the form below to create your company account.
          </p>
        </div>

        <div className="bg-white py-8 px-6 shadow rounded-lg sm:px-10">
          <Form onSubmit={onSubmit}>
            {(methods) => {
              // Store form methods in a ref
              formRef.current = methods;
              return (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <FormInput
                    label="Name"
                    type="text"
                    registration={methods.register("Name")}
                    error={methods.formState.errors.Name}
                    placeholder="johndoe"
                  />

                  <FormInput
                    label="Company Email"
                    type="email"
                    registration={methods.register("CompanyEmail")}
                    error={methods.formState.errors.CompanyEmail}
                    placeholder="john@example.com"
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <FormInput
                    label="Password"
                    type="password"
                    registration={methods.register("password")}
                    error={methods.formState.errors.password}
                    placeholder="••••••••"
                  />

                  <FormInput
                    label="Confirm Password"
                    type="password"
                    registration={methods.register("confirmPassword")}
                    error={methods.formState.errors.confirmPassword}
                    placeholder="••••••••"
                  />
                </div>

                <FormTextarea
                  label="Bio"
                  registration={methods.register("bio")}
                  error={methods.formState.errors.bio}
                  placeholder="Tell us about yourself..."
                  optional
                />

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <FormInput
                    label="Date of Birth"
                    type="date"
                    registration={methods.register("dob")}
                    error={methods.formState.errors.dob}
                  />

                  <FormSelect
                    label="Subscription Plan"
                    registration={methods.register("subscription")}
                    error={methods.formState.errors.subscription}
                    options={subscriptionOptions}
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <FormInput
                    label="Website"
                    type="url"
                    registration={methods.register("website")}
                    error={methods.formState.errors.website}
                    placeholder="https://example.com"
                    optional
                  />

                  <FormInput
                    label="Phone Number"
                    type="tel"
                    registration={methods.register("phone")}
                    error={methods.formState.errors.phone}
                    placeholder="+1 (555) 123-4567"
                    optional
                  />
                </div>

                <div className="space-y-4">
                  <FormCheckbox
                    label="I agree to the terms and conditions"
                    registration={methods.register("acceptTerms")}
                    error={methods.formState.errors.acceptTerms}
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    disabled={methods.formState.isSubmitting}
                  >
                    {methods.formState.isSubmitting
                      ? "Submitting..."
                      : "Sign Up"}
                  </button>
                </div>
              </div>
            )}}
          </Form>

          {formData && (
            <>
              <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Form Submitted Successfully!
                </h3>
                <pre className="text-sm text-gray-600 overflow-auto">
                  {JSON.stringify(formData, null, 2)}
                </pre>
                {apiResponse && (
                  <div className="mt-4 p-3 bg-green-50 rounded-md">
                    <p className="text-sm text-green-700">
                      ✓ {apiResponse.message}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleSaveToDatabase}
                disabled={!formData || isSaving}
                className="mt-4 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? "Saving to Database..." : "Save to Database"}
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
