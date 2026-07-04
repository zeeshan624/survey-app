// import { Schema, models, model } from "mongoose";

// const SurveyResponseSchema = new Schema(
//   {
//     surveyId: { type: Schema.Types.ObjectId, ref: "Survey", required: true, index: true },
//     folderId: { type: Schema.Types.ObjectId, ref: "Folder", required: true },
//     dts_id: { type: String, required: true, index: true },
//     responses: { type: Schema.Types.Mixed, default: {} },
    // submittedBy: { type: Schema.Types.ObjectId, ref: "User" },
//   },
//   { timestamps: true }
// );

// SurveyResponseSchema.index({ surveyId: 1, dts_id: 1 }, { unique: true });

// export default models.SurveyResponse || model("SurveyResponse", SurveyResponseSchema);



// new code udpte for status remakrs 
import { Schema, models, model } from "mongoose";

const SurveyResponseSchema = new Schema(
  {
    surveyId: { type: Schema.Types.ObjectId, ref: "Survey", required: true, index: true },
    folderId: { type: Schema.Types.ObjectId, ref: "Folder", required: true },
    dts_id: { type: String, required: true, index: true },
    responses: { type: Schema.Types.Mixed, default: {} },
    submittedBy: { type: Schema.Types.ObjectId, ref: "User" },

    // Admin ke liye review status
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
    completedAt: { type: Date, default: null },
    completionRemarks: { type: String, default: "" },
  },
  { timestamps: true }
);

SurveyResponseSchema.index({ surveyId: 1, dts_id: 1 }, { unique: true });

export default models.SurveyResponse || model("SurveyResponse", SurveyResponseSchema);
