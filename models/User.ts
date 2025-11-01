import mongoose, { Schema, Document, Model } from "mongoose";

// Define the interface for the User document
interface IUser extends Document {
  Name: string;
  companyEmail: string;
  password: string;
  bio?: string;
  dob: Date;
  subscription: "free" | "pro" | "enterprise";
  website?: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

// Define the User schema
const userSchema = new Schema<IUser>(
  {
    Name: {
      type: String,
      required: [true, "Employee ID is required"],
      unique: true,
      trim: true,
      minlength: [2, "Employee ID must be at least 2 characters long"],
    },
    companyEmail: {
      type: String,
      required: [true, "Company email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
    },
    bio: {
      type: String,
      maxlength: [160, "Bio cannot be longer than 160 characters"],
      trim: true,
    },
    dob: {
      type: Date,
      required: [true, "Date of birth is required"],
    },
    subscription: {
      type: String,
      enum: ["free", "pro", "enterprise"],
      default: "free",
    },
    website: {
      type: String,
      trim: true,
      match: [
        /^https?:\/\/[\w\d.-]+\.[a-z]{2,}(?:\/\S*)?$/i,
        "Please enter a valid URL",
      ],
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[0-9\s-]+$/, "Please enter a valid phone number"],
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const bcrypt = await import("bcryptjs");
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    if (error instanceof Error) {
      next(error);
    } else {
      next(new Error("An unknown error occurred while hashing the password"));
    }
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  const bcrypt = await import("bcryptjs");
  return bcrypt.compare(candidatePassword, this.password);
};

// Create and export the model
type UserModel = Model<IUser> & {
  comparePassword: (candidatePassword: string) => Promise<boolean>;
};

const User =
  (mongoose.models.User as UserModel) ||
  mongoose.model<IUser, UserModel>("User", userSchema);

export type { IUser };
export default User;
