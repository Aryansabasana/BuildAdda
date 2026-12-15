import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IMemberContribution {
  memberName: string;
  role: string;
  contribution: string;
}

export interface ISubmission extends Document {
  hackathonId: Types.ObjectId;
  teamId?: Types.ObjectId;
  userId: Types.ObjectId;
  projectName: string;
  tagline: string;
  description: string;
  problemStatementCode: string;
  track: string;
  githubUrl: string;
  liveUrl: string;
  demoVideoUrl: string;
  presentationUrl: string;
  technologies: string[];
  memberContributions: IMemberContribution[];
  status: "not_submitted" | "submitted" | "under_review" | "evaluated";
  averageScore: number;
  rank?: number;
  awardTitle?: string;
  featuredWinner: boolean;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    hackathonId: { type: Schema.Types.ObjectId, ref: "Hackathon", required: true, index: true },
    teamId: { type: Schema.Types.ObjectId, ref: "Team", index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    projectName: { type: String, required: true, trim: true },
    tagline: { type: String, default: "" },
    description: { type: String, required: true },
    problemStatementCode: { type: String, default: "" },
    track: { type: String, default: "" },
    githubUrl: { type: String, required: true },
    liveUrl: { type: String, default: "" },
    demoVideoUrl: { type: String, default: "" },
    presentationUrl: { type: String, default: "" },
    technologies: { type: [String], default: [] },
    memberContributions: [
      {
        memberName: { type: String, required: true },
        role: { type: String, default: "" },
        contribution: { type: String, default: "" },
      },
    ],
    status: {
      type: String,
      enum: ["not_submitted", "submitted", "under_review", "evaluated"],
      default: "submitted",
      index: true,
    },
    averageScore: { type: Number, default: 0, index: true },
    rank: { type: Number },
    awardTitle: { type: String, default: "" },
    featuredWinner: { type: Boolean, default: false, index: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Submission: Model<ISubmission> =
  mongoose.models.Submission || mongoose.model<ISubmission>("Submission", SubmissionSchema);
