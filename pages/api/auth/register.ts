import { NextApiRequest, NextApiResponse } from "next";
import { sendError, sendSuccess, validateRequest } from "@/lib/apiResponse";
import User, { IUser } from "@/models/User";
import dbConnect from "@/lib/db";

interface RegisterRequest extends NextApiRequest {
  body: Omit<IUser, "comparePassword" | "createdAt" | "updatedAt"> & {
    confirmPassword: string;
  };
}

export default async function handler(
  req: RegisterRequest,
  res: NextApiResponse
) {
  // Validate request method
  validateRequest(req, res, "POST");

  try {
    // Connect to database
    await dbConnect();

    const {
      Name,
      companyEmail,
      password,
      bio,
      dob,
      subscription = "free" as const,
      website,
      phone,
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ Name }, { companyEmail: companyEmail.toLowerCase() }],
    });

    if (existingUser) {
      return sendError(
        res,
        "User with this email or employee ID already exists",
        400
      );
    }

    // Create new user
    const user = new User({
      Name,
      companyEmail: companyEmail.toLowerCase(),
      password,
      bio,
      dob: new Date(dob),
      subscription,
      website,
      phone,
    });

    // Save user to database
    const savedUser = await user.save();

    // Create a response object without the password
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userResponse } = savedUser.toObject();

    return sendSuccess(res, { user: userResponse }, 201);
  } catch (error: unknown) {
    console.error("Registration error:", error);
    return sendError(res, "Registration failed", 500, error);
  }
}
