import { Schema, models, model } from "mongoose";

const MasterRecordSchema = new Schema(
  {
    dts_id: { type: String, required: true, unique: true, index: true },
    dts_name: { type: String, required: true },
    feeder_id: { type: String, required: true, index: true },
    feeder_name: { type: String, required: true },
    rating: { type: String },
    type: { type: String },
  },
  { timestamps: true }
);

export default models.MasterRecord || model("MasterRecord", MasterRecordSchema);