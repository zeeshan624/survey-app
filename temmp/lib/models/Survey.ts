import { Schema, models, model } from "mongoose";

const MASTER_FIELD_KEYS = [
  "dts_id",
  "dts_name",
  "feeder_id",
  "feeder_name",
  "rating",
  "type",
] as const;

const SurveySchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    folderId: { type: Schema.Types.ObjectId, ref: "Folder", required: true },
    masterFields: {
      type: [{ type: String, enum: MASTER_FIELD_KEYS }],
      default: ["dts_id", "dts_name", "feeder_id", "feeder_name"],
    },
    fields: [{ type: Schema.Types.ObjectId, ref: "SurveyField" }],
    status: {
      type: String,
      enum: ["draft", "active", "closed"],
      default: "draft",
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default models.Survey || model("Survey", SurveySchema);