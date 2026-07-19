import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Employee from "@/lib/models/Employee";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;
  const body = await req.json();

  const updates: Record<string, unknown> = {};
  if (body.employee_id !== undefined) updates.employee_id = body.employee_id;
  if (body.employee_name !== undefined) updates.employee_name = body.employee_name;

  const employee = await Employee.findByIdAndUpdate(id, updates, { new: true });
  if (!employee) {
    return NextResponse.json({ error: "Employee nahi mila" }, { status: 404 });
  }
  return NextResponse.json({ employee });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;
  await Employee.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
