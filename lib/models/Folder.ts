import { Schema, models, model } from "mongoose";

const FolderSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    dtsLinked: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default models.Folder || model("Folder", FolderSchema);