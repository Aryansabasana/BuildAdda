import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ITrack {
  name: string;
  description: string;
  prize: string;
}

export interface IScheduleItem {
  time: string;
  title: string;
  description: string;
}

export interface IProblemStatement {
  code: string;
  title: string;
  summary: string;
  track: string;
}

export interface IJudgingCriterion {
  name: string;
  description: string;
  weight: number;
  maxScore: number;
}

export interface IMentor {
  name: string;
  role: string;
  organization: string;
}

export interface IFaq {
  question: string;
  answer: string;
}

export interface IHackathon extends Document {
  title: string;
  slug: string;
  tagline: string;
  description: string;
  bannerUrl: string;
  organizerId: Types.ObjectId;
  organizerName: string;
  status: "draft" | "pending_approval" | "approved" | "rejected" | "completed";
  mode: "online" | "offline" | "hybrid";
  location: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  categories: string[];
  technologies: string[];
  prizePool: string;
  prizePoolAmount: number;
  registrationDeadline: Date;
  startDate: Date;
  endDate: Date;
  minTeamSize: number;
  maxTeamSize: number;
  eligibility: string;
  rules: string[];
  tracks: ITrack[];
  schedule: IScheduleItem[];
  problemStatements: IProblemStatement[];
  judgingCriteria: IJudgingCriterion[];
  mentors: IMentor[];
  faqs: IFaq[];
  featured: boolean;
  resultsPublished: boolean;
  registrationsCount: number;
  viewsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const HackathonSchema = new Schema<IHackathon>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    tagline: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    bannerUrl: { type: String, default: "" },
    organizerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    organizerName: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["draft", "pending_approval", "approved", "rejected", "completed"],
      default: "pending_approval",
      index: true,
    },
    mode: {
      type: String,
      enum: ["online", "offline", "hybrid"],
      required: true,
      index: true,
    },
    location: { type: String, default: "Global / Remote" },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
      index: true,
    },
    categories: { type: [String], default: [], index: true },
    technologies: { type: [String], default: [], index: true },
    prizePool: { type: String, required: true },
    prizePoolAmount: { type: Number, required: true, default: 0, index: true },
    registrationDeadline: { type: Date, required: true, index: true },
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true },
    minTeamSize: { type: Number, default: 1, min: 1 },
    maxTeamSize: { type: Number, default: 4, min: 1 },
    eligibility: { type: String, default: "Open to students, engineers, and independent builders worldwide." },
    rules: { type: [String], default: [] },
    tracks: [
      {
        name: { type: String, required: true },
        description: { type: String, default: "" },
        prize: { type: String, default: "" },
      },
    ],
    schedule: [
      {
        time: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, default: "" },
      },
    ],
    problemStatements: [
      {
        code: { type: String, required: true },
        title: { type: String, required: true },
        summary: { type: String, default: "" },
        track: { type: String, default: "" },
      },
    ],
    judgingCriteria: [
      {
        name: { type: String, required: true },
        description: { type: String, default: "" },
        weight: { type: Number, default: 20 },
        maxScore: { type: Number, default: 10 },
      },
    ],
    mentors: [
      {
        name: { type: String, required: true },
        role: { type: String, default: "" },
        organization: { type: String, default: "" },
      },
    ],
    faqs: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
      },
    ],
    featured: { type: Boolean, default: false, index: true },
    resultsPublished: { type: Boolean, default: false },
    registrationsCount: { type: Number, default: 0 },
    viewsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

HackathonSchema.index({ title: "text", tagline: "text", organizerName: "text", categories: "text", technologies: "text" });

export const Hackathon: Model<IHackathon> =
  mongoose.models.Hackathon || mongoose.model<IHackathon>("Hackathon", HackathonSchema);
