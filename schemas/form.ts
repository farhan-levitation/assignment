import { z } from "zod";
import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import { IUser } from "@/models/User";

const subscriptionTypes = ["free", "pro", "enterprise"] as const;

export const formSchema = z
  .object({
    Name: z
      .string()
      .min(2, { message: "Name must be at least 2 characters." })
      .describe("Name: "),

    CompanyEmail: z
      .string()
      .email({ message: "Please enter a valid CompanyEmail address." })
      .describe("CompanyEmail: ")
      .refine(async (email) => {
        try {
          await dbConnect();
          const UserModel = mongoose.model<IUser>('User');
          const existingUser = await UserModel.findOne({ companyEmail: email });
          return !existingUser;
        } catch (error) {
          console.error("Error checking email uniqueness:", error);
          return false;
        }
      }, { message: "This email is already registered. Please use a different email or login instead." }),

    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters." })
      .describe("Password: "),

    confirmPassword: z.string().describe("Confirm Password: "),

    bio: z
      .string()
      .max(160, { message: "Bio must not be longer than 160 characters." })
      .optional()
      .describe("Bio: "),

    dob: z
      .union([z.string(), z.date()])
      .transform((val) => new Date(val))
      .refine((date) => !isNaN(date.getTime()), {
        message: "Please enter a valid date",
      })
      .describe("Date of Birth: "),

    acceptTerms: z
      .boolean()
      .refine((val) => val === true, {
        message: "You must accept the terms and conditions.",
      })
      .describe("I accept the terms and conditions"),

    subscription: z.enum(subscriptionTypes).describe("Subscription Type: "),

    website: z
      .string()
      .url({ message: "Please enter a valid URL." })
      .optional()
      .or(z.literal(""))
      .describe("Website (optional): "),

    phone: z
      .string()
      .regex(/^\+?[0-9\s-]+$/, {
        message: "Please enter a valid phone number.",
      })
      .optional()
      .or(z.literal(""))
      .describe("Phone (optional): "),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type FormValues = z.infer<typeof formSchema>;
