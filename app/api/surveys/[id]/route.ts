import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Survey from "@/lib/models/Survey";
import SurveyField from "@/lib/models/SurveyField";
import Folder from "@/lib/models/Folder"; 

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;

  const survey = await Survey.findById(id)
    .populate("folderId", "name dtsLinked")
    .populate("fields");

  if (!survey) {
    return NextResponse.json({ error: "Survey nahi mila" }, { status: 404 });
  }

  return NextResponse.json({ survey });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;
  const body = await req.json();

  const survey = await Survey.findByIdAndUpdate(id, body, { new: true });
  if (!survey) {
    return NextResponse.json({ error: "Survey nahi mila" }, { status: 404 });
  }

  return NextResponse.json({ survey });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;
  await Survey.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}