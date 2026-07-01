import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import SurveyField from "@/lib/models/SurveyField";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;
  const body = await req.json();
  const field = await SurveyField.findByIdAndUpdate(id, body, { new: true });
  if (!field) {
    return NextResponse.json({ error: "Field nahi mila" }, { status: 404 });
  }
  return NextResponse.json({ field });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;
  await SurveyField.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}