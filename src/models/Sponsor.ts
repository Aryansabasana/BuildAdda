import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ISponsor extends Document {
  hackathonId: Types.ObjectId;
  name: string;
  tier: "Title" | "Platinum" | "Gold" | "Community";
  websiteUrl: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const SponsorSchema = new Schema<ISponsor>(
  {
    hackathonId: { type: Schema.Types.ObjectId, ref: "Hackathon", required: true, index: true },
    name: { type: String, required: true, trim: true },
    tier: {
      type: String,
      enum: ["Title", "Platinum", "Gold", "Community"],
      default: "Gold",
    },
    websiteUrl: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Sponsor: Model<ISponsor> =
  mongoose.models.Sponsor || mongoose.model<ISponsor>("Sponsor", SponsorSchema);
