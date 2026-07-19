import { Schema, models, model } from "mongoose";

const ConditionalFollowUpSchema = new Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: {
      type: String,
      enum: ["text", "number", "image", "location"],
      required: true,
    },
    required: { type: Boolean, default: false },
  },
  { _id: false }
);

const ConditionalSchema = new Schema(
  {
    enabled: { type: Boolean, default: false },
    triggerOn: { type: String, enum: ["yes", "no"] },
    followUp: ConditionalFollowUpSchema,
  },
  { _id: false }
);

const SurveyFieldSchema = new Schema(
  {
    folderId: { type: Schema.Types.ObjectId, ref: "Folder", required: true },
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: {
      type: String,
      enum: ["text", "number", "image", "select", "date", "yesno", "location", "employee"],
      required: true,
    },
    options: [{ type: String }],
    required: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    conditional: ConditionalSchema,
  },
  { timestamps: true }
);

export default models.SurveyField || model("SurveyField", SurveyFieldSchema);