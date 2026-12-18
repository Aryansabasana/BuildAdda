import mongoose, { Schema, Document, Model } from "mongoose";

export type UserRole = "participant" | "organizer" | "judge" | "admin";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  emailVerified: boolean;
  verificationToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  profileCompleted: boolean;
  bio: string;
  organization: string;
  title: string;
  skills: string[];
  githubUrl: string;
  portfolioUrl: string;
  status: "active" | "suspended";
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["participant", "organizer", "judge", "admin"],
      default: "participant",
      index: true,
    },
    emailVerified: { type: Boolean, default: false },
    verificationToken: { type: String, index: true, sparse: true },
    resetPasswordToken: { type: String, index: true, sparse: true },
    resetPasswordExpires: { type: Date },
    profileCompleted: { type: Boolean, default: false },
    bio: { type: String, default: "" },
    organization: { type: String, default: "" },
    title: { type: String, default: "" },
    skills: { type: [String], default: [] },
    githubUrl: { type: String, default: "" },
    portfolioUrl: { type: String, default: "" },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
