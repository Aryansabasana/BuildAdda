import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ITeamMember extends Document {
  teamId: Types.ObjectId;
  hackathonId: Types.ObjectId;
  userId: Types.ObjectId;
  role: "leader" | "member";
  contributionRole: string;
  joinedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true, index: true },
    hackathonId: { type: Schema.Types.ObjectId, ref: "Hackathon", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["leader", "member"], default: "member" },
    contributionRole: { type: String, default: "Builder" },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

TeamMemberSchema.index({ hackathonId: 1, userId: 1 }, { unique: true });

export const TeamMember: Model<ITeamMember> =
  mongoose.models.TeamMember || mongoose.model<ITeamMember>("TeamMember", TeamMemberSchema);
