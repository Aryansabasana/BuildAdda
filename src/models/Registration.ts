import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IRegistration extends Document {
  hackathonId: Types.ObjectId;
  userId: Types.ObjectId;
  teamId?: Types.ObjectId;
  participationType: "individual" | "team";
  status: "registered" | "confirmed" | "waitlisted" | "withdrawn";
  trackPreference: string;
  experienceLevel: string;
  motivation: string;
  createdAt: Date;
  updatedAt: Date;
}

const RegistrationSchema = new Schema<IRegistration>(
  {
    hackathonId: { type: Schema.Types.ObjectId, ref: "Hackathon", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    teamId: { type: Schema.Types.ObjectId, ref: "Team", index: true },
    participationType: { type: String, enum: ["individual", "team"], default: "individual" },
    status: {
      type: String,
      enum: ["registered", "confirmed", "waitlisted", "withdrawn"],
      default: "confirmed",
      index: true,
    },
    trackPreference: { type: String, default: "" },
    experienceLevel: { type: String, default: "Intermediate" },
    motivation: { type: String, default: "" },
  },
  { timestamps: true }
);

RegistrationSchema.index({ hackathonId: 1, userId: 1 }, { unique: true });

export const Registration: Model<IRegistration> =
  mongoose.models.Registration || mongoose.model<IRegistration>("Registration", RegistrationSchema);
