import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ICriterionScore {
  criterionName: string;
  score: number;
  maxScore: number;
  weight: number;
}

export interface IEvaluation extends Document {
  hackathonId: Types.ObjectId;
  submissionId: Types.ObjectId;
  judgeId: Types.ObjectId;
  scores: ICriterionScore[];
  totalWeightedScore: number;
  feedback: string;
  recommendation: "strong_winner" | "finalist" | "solid" | "needs_work";
  createdAt: Date;
  updatedAt: Date;
}

const EvaluationSchema = new Schema<IEvaluation>(
  {
    hackathonId: { type: Schema.Types.ObjectId, ref: "Hackathon", required: true, index: true },
    submissionId: { type: Schema.Types.ObjectId, ref: "Submission", required: true, index: true },
    judgeId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    scores: [
      {
        criterionName: { type: String, required: true },
        score: { type: Number, required: true },
        maxScore: { type: Number, required: true },
        weight: { type: Number, required: true },
      },
    ],
    totalWeightedScore: { type: Number, required: true },
    feedback: { type: String, required: true },
    recommendation: {
      type: String,
      enum: ["strong_winner", "finalist", "solid", "needs_work"],
      default: "solid",
    },
  },
  { timestamps: true }
);

EvaluationSchema.index({ submissionId: 1, judgeId: 1 }, { unique: true });

export const Evaluation: Model<IEvaluation> =
  mongoose.models.Evaluation || mongoose.model<IEvaluation>("Evaluation", EvaluationSchema);
