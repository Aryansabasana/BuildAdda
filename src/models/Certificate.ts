import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ICertificate extends Document {
  certificateId: string;
  hackathonId: Types.ObjectId;
  userId: Types.ObjectId;
  teamId?: Types.ObjectId;
  recipientName: string;
  hackathonTitle: string;
  organizerName: string;
  type: "winner" | "finalist" | "participant";
  awardTitle: string;
  projectName: string;
  issuedAt: Date;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    certificateId: { type: String, required: true, unique: true, uppercase: true, index: true },
    hackathonId: { type: Schema.Types.ObjectId, ref: "Hackathon", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    teamId: { type: Schema.Types.ObjectId, ref: "Team" },
    recipientName: { type: String, required: true },
    hackathonTitle: { type: String, required: true },
    organizerName: { type: String, required: true },
    type: { type: String, enum: ["winner", "finalist", "participant"], default: "participant" },
    awardTitle: { type: String, required: true },
    projectName: { type: String, default: "" },
    issuedAt: { type: Date, default: Date.now },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Certificate: Model<ICertificate> =
  mongoose.models.Certificate || mongoose.model<ICertificate>("Certificate", CertificateSchema);
