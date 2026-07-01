import { Schema, models, model } from "mongoose";

const ImportJobSchema = new Schema(
  {
    fileName: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "processing", "done", "failed"],
      default: "pending",
    },
    totalRows: { type: Number, default: 0 },
    processedRows: { type: Number, default: 0 },
    errors: [{ type: String }],
    finishedAt: { type: Date },
  },
  { timestamps: true }
);

export default models.ImportJob || model("ImportJob", ImportJobSchema);