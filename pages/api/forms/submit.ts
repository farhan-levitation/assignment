import { NextApiRequest, NextApiResponse } from "next";
import { sendError, sendSuccess, validateRequest } from "@/lib/apiResponse";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { z } from "zod";

// Define the form data schema for validation
const formDataSchema = z.object({
  Name: z.string().min(2, "Employee ID must be at least 2 characters"),
  CompanyEmail: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  bio: z.string().optional(),
  dob: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val)),
  subscription: z.enum(["free", "pro", "enterprise"]),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  phone: z.string().optional(),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Only allow POST requests
  validateRequest(req, res, "POST");

  try {
    await dbConnect();

    // Validate request body
    const result = await formDataSchema.safeParseAsync(req.body);

    if (!result.success) {
      return sendError(res, "Validation failed", 400, result.error);
    }

    const formData = result.data;

    // Check if user already exists
    const existingUser = await User.findOne({
      companyEmail: formData.CompanyEmail.toLowerCase(),
    });

    if (existingUser) {
      return sendError(res, "A user with this email already exists", 400);
    }

    // Create new user
    const user = new User({
      Name: formData.Name,
      companyEmail: formData.CompanyEmail.toLowerCase(),
      password: formData.password, // This will be hashed by the User model's pre-save hook
      bio: formData.bio,
      dob: formData.dob,
      subscription: formData.subscription,
      website: formData.website,
      phone: formData.phone,
    });

    // Save user to database
    const savedUser = await user.save();

    // Create a response object without the password
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userResponse } = savedUser.toObject();

    return sendSuccess(res, {
      user: userResponse,
      message: "User registered successfully",
    });
  } catch (error) {
    console.error("Error saving form data:", error);
    return sendError(res, "Failed to save form data", 500, error);
  }
}
