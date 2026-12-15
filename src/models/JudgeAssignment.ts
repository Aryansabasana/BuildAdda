import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IJudgeAssignment extends Document {
  hackathonId: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  organization: string;
  specialty: string;
  assignedSubmissionIds: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const JudgeAssignmentSchema = new Schema<IJudgeAssignment>(
  {
    hackathonId: { type: Schema.Types.ObjectId, ref: "Hackathon", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, default: "Technical Judge" },
    organization: { type: String, default: "" },
    specialty: { type: String, default: "" },
    assignedSubmissionIds: [{ type: Schema.Types.ObjectId, ref: "Submission" }],
  },
  { timestamps: true }
);

JudgeAssignmentSchema.index({ hackathonId: 1, userId: 1 }, { unique: true });

export const JudgeAssignment: Model<IJudgeAssignment> =
  mongoose.models.JudgeAssignment ||
  mongoose.model<IJudgeAssignment>("JudgeAssignment", JudgeAssignmentSchema);
