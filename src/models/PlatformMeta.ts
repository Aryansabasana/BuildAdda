import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ICategory extends Document {
  name: string;
  slug: string;
  description: string;
  featured: boolean;
  sortOrder: number;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    featured: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema);

export interface IEventReport extends Document {
  hackathonId: Types.ObjectId;
  reporterId?: Types.ObjectId;
  reason: string;
  details: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: Date;
}

const EventReportSchema = new Schema<IEventReport>(
  {
    hackathonId: { type: Schema.Types.ObjectId, ref: "Hackathon", required: true, index: true },
    reporterId: { type: Schema.Types.ObjectId, ref: "User" },
    reason: { type: String, required: true },
    details: { type: String, default: "" },
    status: { type: String, enum: ["open", "resolved", "dismissed"], default: "open", index: true },
  },
  { timestamps: true }
);

export const EventReport: Model<IEventReport> =
  mongoose.models.EventReport || mongoose.model<IEventReport>("EventReport", EventReportSchema);

export interface IPlatformSetting extends Document {
  key: string;
  platformName: string;
  tagline: string;
  requireHackathonApproval: boolean;
  allowPublicRegistration: boolean;
  maintenanceMode: boolean;
  supportEmail: string;
}

const PlatformSettingSchema = new Schema<IPlatformSetting>(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    platformName: { type: String, default: "BuildAdda" },
    tagline: { type: String, default: "Where builders become innovators." },
    requireHackathonApproval: { type: Boolean, default: true },
    allowPublicRegistration: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    supportEmail: { type: String, default: "ops@buildadda.dev" },
  },
  { timestamps: true }
);

export const PlatformSetting: Model<IPlatformSetting> =
  mongoose.models.PlatformSetting ||
  mongoose.model<IPlatformSetting>("PlatformSetting", PlatformSettingSchema);
