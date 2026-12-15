import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ITeam extends Document {
  hackathonId: Types.ObjectId;
  name: string;
  inviteCode: string;
  leaderId: Types.ObjectId;
  maxSize: number;
  track: string;
  lookingForMembers: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TeamSchema = new Schema<ITeam>(
  {
    hackathonId: { type: Schema.Types.ObjectId, ref: "Hackathon", required: true, index: true },
    name: { type: String, required: true, trim: true },
    inviteCode: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    leaderId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    maxSize: { type: Number, required: true, min: 1 },
    track: { type: String, default: "" },
    lookingForMembers: { type: Boolean, default: false },
  },
  { timestamps: true }
);

TeamSchema.index({ hackathonId: 1, name: 1 }, { unique: true });

export const Team: Model<ITeam> =
  mongoose.models.Team || mongoose.model<ITeam>("Team", TeamSchema);
