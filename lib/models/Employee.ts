import { Schema, models, model } from "mongoose";

const EmployeeSchema = new Schema(
  {
    employee_id: { type: String, required: true, unique: true, index: true },
    employee_name: { type: String, required: true },
  },
  { timestamps: true }
);

export default models.Employee || model("Employee", EmployeeSchema);
