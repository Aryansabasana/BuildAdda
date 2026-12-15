import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface INotification extends Document {
  userId: Types.ObjectId;
  hackathonId?: Types.ObjectId;
  title: string;
  message: string;
  type: "announcement" | "team" | "submission" | "result" | "system";
  read: boolean;
  link: string;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    hackathonId: { type: Schema.Types.ObjectId, ref: "Hackathon", index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["announcement", "team", "submission", "result", "system"],
      default: "system",
    },
    read: { type: Boolean, default: false, index: true },
    link: { type: String, default: "/dashboard" },
  },
  { timestamps: true }
);

export const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);
